const { supabase } = require('../config/supabase');
const { groq } = require('../config/groq');
const { sendEmail } = require('../../services/emailService');

/**
 * Generate presentation with AI
 */
async function generatePresentation(req, res) {
  try {
    const { userId } = req.user;
    const { topic, audience, slideCount, style, includeImages } = req.body;

    console.log('[Generate Presentation] Request:', { topic, audience, slideCount, style });

    if (!topic) {
      return res.status(400).json({
        success: false,
        message: 'Topic is required'
      });
    }

    // Generate presentation content using Groq AI
    const prompt = `You are a professional presentation designer. Create a ${slideCount}-slide presentation about "${topic}" for ${audience || 'general audience'}.

⚠️ IMPORTANT: Return ONLY structured JSON data. Do NOT generate HTML, CSS, or code.

For each slide, provide:
1. Slide type (title, content, image, two-column, quote, comparison, section, timeline, thank-you)
2. Slide title (concise, engaging)
3. Content based on slide type
4. Speaker notes (1-2 sentences)
5. Image description (for AI image generation) if relevant

Return ONLY this JSON structure:
{
  "title": "Presentation Title",
  "description": "Brief description",
  "theme": "${style}",
  "slides": [
    {
      "slideNumber": 1,
      "type": "title",
      "title": "Main Title Here",
      "subtitle": "Subtitle or tagline",
      "notes": "Opening remarks"
    },
    {
      "slideNumber": 2,
      "type": "content",
      "title": "Section Title",
      "bullets": ["Point 1", "Point 2", "Point 3"],
      "imagePrompt": "${includeImages ? 'relevant image description' : ''}",
      "notes": "Explain each point"
    },
    {
      "slideNumber": 3,
      "type": "image",
      "title": "Visual Example",
      "content": "Brief description",
      "imagePrompt": "detailed description for AI image",
      "notes": "Discuss the visual"
    }
  ]
}

Make it ${style}, engaging, and visually compelling. Use variety in slide types.`;

    const completion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      response_format: { type: 'json_object' },
    });

    const aiResponse = JSON.parse(completion.choices[0].message.content);
    console.log('[Generate Presentation] AI generated', aiResponse.slides?.length, 'slides');

    // Define color schemes
    const colorSchemes = {
      professional: {
        primary: "#06b6d4",
        secondary: "#3b82f6",
        background: "#0a0a0a",
        text: "#ffffff",
        accent: "#8b5cf6"
      },
      creative: {
        primary: "#a855f7",
        secondary: "#ec4899",
        background: "#0a0a0a",
        text: "#ffffff",
        accent: "#f59e0b"
      },
      minimal: {
        primary: "#10b981",
        secondary: "#14b8a6",
        background: "#0a0a0a",
        text: "#ffffff",
        accent: "#6366f1"
      }
    };

    // Create presentation in database
    const { data: presentation, error: presentationError } = await supabase
      .from('presentations')
      .insert({
        user_id: userId,
        title: aiResponse.title,
        description: aiResponse.description || `Presentation about ${topic}`,
        theme: style,
        color_scheme: colorSchemes[style] || colorSchemes.professional,
        slide_count: aiResponse.slides?.length || 0,
      })
      .select()
      .single();

    if (presentationError) {
      console.error('[Generate Presentation] DB Error:', presentationError);
      throw presentationError;
    }

    console.log('[Generate Presentation] Created presentation:', presentation.id);

    // Insert slides
    const slides = (aiResponse.slides || []).map((slide, index) => ({
      presentation_id: presentation.id,
      slide_number: index + 1,
      slide_type: slide.type || 'content',
      content: {
        title: slide.title,
        subtitle: slide.subtitle,
        content: slide.content,
        bullets: slide.bullets,
        leftContent: slide.leftContent,
        rightContent: slide.rightContent,
        leftBullets: slide.leftBullets,
        rightBullets: slide.rightBullets,
        leftTitle: slide.leftTitle,
        rightTitle: slide.rightTitle,
        leftItems: slide.leftItems,
        rightItems: slide.rightItems,
        quote: slide.quote,
        author: slide.author,
        role: slide.role,
        events: slide.events,
        message: slide.message,
        contact: slide.contact,
        imagePrompt: slide.imagePrompt,
        imageUrl: slide.imageUrl,
        notes: slide.notes
      }
    }));

    const { error: slidesError } = await supabase
      .from('slides')
      .insert(slides);

    if (slidesError) {
      console.error('[Generate Presentation] Slides Error:', slidesError);
      throw slidesError;
    }

    console.log('[Generate Presentation] Inserted', slides.length, 'slides');

    // Send presentation generated email
    try {
      const { data: user } = await supabase
        .from('users')
        .select('email, full_name')
        .eq('id', userId)
        .single();
      
      if (user) {
        await sendEmail(user.email, 'presentationGenerated', {
          userName: user.full_name,
          presentationTitle: presentation.title,
          slideCount: slides.length,
          theme: style
        });
        console.log(`✓ Presentation generated email sent to ${user.email}`);
      }
    } catch (emailError) {
      console.error('Failed to send presentation email:', emailError);
    }

    res.status(201).json({
      success: true,
      message: 'Presentation generated successfully',
      data: {
        presentationId: presentation.id,
        title: presentation.title,
        slideCount: slides.length
      }
    });
  } catch (error) {
    console.error('[Generate Presentation] Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate presentation'
    });
  }
}

/**
 * Get user's presentations
 */
async function getUserPresentations(req, res) {
  try {
    const { userId } = req.user;

    const { data: presentations, error } = await supabase
      .from('presentations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data: presentations || []
    });
  } catch (error) {
    console.error('[Get Presentations] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch presentations'
    });
  }
}

/**
 * Get presentation with slides
 */
async function getPresentation(req, res) {
  try {
    const { presentationId } = req.params;
    const { userId } = req.user;

    const { data: presentation, error: presentationError } = await supabase
      .from('presentations')
      .select('*')
      .eq('id', presentationId)
      .eq('user_id', userId)
      .single();

    if (presentationError || !presentation) {
      return res.status(404).json({
        success: false,
        message: 'Presentation not found'
      });
    }

    const { data: slides, error: slidesError } = await supabase
      .from('slides')
      .select('*')
      .eq('presentation_id', presentationId)
      .order('slide_number');

    if (slidesError) throw slidesError;

    res.json({
      success: true,
      data: {
        ...presentation,
        slides: slides || []
      }
    });
  } catch (error) {
    console.error('[Get Presentation] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch presentation'
    });
  }
}

/**
 * Update presentation
 */
async function updatePresentation(req, res) {
  try {
    const { presentationId } = req.params;
    const { userId } = req.user;
    const updates = req.body;

    const { data: presentation, error } = await supabase
      .from('presentations')
      .update(updates)
      .eq('id', presentationId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      data: presentation
    });
  } catch (error) {
    console.error('[Update Presentation] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update presentation'
    });
  }
}

/**
 * Delete presentation
 */
async function deletePresentation(req, res) {
  try {
    const { presentationId } = req.params;
    const { userId } = req.user;

    const { error } = await supabase
      .from('presentations')
      .delete()
      .eq('id', presentationId)
      .eq('user_id', userId);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Presentation deleted successfully'
    });
  } catch (error) {
    console.error('[Delete Presentation] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete presentation'
    });
  }
}

/**
 * Update slide
 */
async function updateSlide(req, res) {
  try {
    const { slideId } = req.params;
    const updates = req.body;

    const { data: slide, error } = await supabase
      .from('slides')
      .update(updates)
      .eq('id', slideId)
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      data: slide
    });
  } catch (error) {
    console.error('[Update Slide] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update slide'
    });
  }
}

module.exports = {
  generatePresentation,
  getUserPresentations,
  getPresentation,
  updatePresentation,
  deletePresentation,
  updateSlide
};
