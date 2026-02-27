# AI Presentation Builder - Zero-Cost Implementation Plan

## Overview
Build an AI-powered presentation builder that converts ideas into stunning slide decks with visual storytelling - using entirely free/open-source tools.

---

## Tech Stack (100% Free)

### Frontend
- **Framework**: Next.js 14+ (React)
- **UI Components**: shadcn/ui (free, open-source)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Slide Rendering**: 
  - Reveal.js (open-source presentation framework)
  - OR react-pptx (generate PowerPoint files)
  - OR HTML2Canvas + jsPDF (export as PDF)

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **API Routes**: Next.js API Routes (serverless)

### AI Services (Free Tiers)
- **Text Generation**: 
  - Groq API (Free tier: 14,400 requests/day)
  - OR Hugging Face Inference API (Free)
  - OR OpenAI (Free tier: $5 credit for new users)
- **Image Generation**: 
  - Hugging Face Stable Diffusion (Free)
  - OR Pollinations.ai (Completely free, no API key)
  - OR Replicate (Free tier available)
- **Icons/Graphics**: 
  - Iconify (100,000+ free icons)
  - Unsplash API (Free, 50 requests/hour)

### Database (Free Tier)
- **Supabase**: Free tier (500MB database)
- OR **MongoDB Atlas**: Free tier (512MB)
- OR **PostgreSQL** on Railway.app (Free tier)

### Storage Strategy
- **Presentations stored as JSON/text in database** (no binary files)
- **Images stored as URLs** (use external CDN or data URLs)
- **PDF/PPTX generated on-demand** (client-side, not stored)
- **No file storage service needed** ✅

---

## How It Works: AI + Templates Architecture

### ⚠️ Important: AI Does NOT Generate HTML Code

The AI generates **structured JSON data**, not HTML code. Here's the flow:

```
1. User Input → "Create a presentation about AI in Healthcare"
   ↓
2. AI (Groq) → Generates JSON:
   {
     "title": "AI in Healthcare",
     "slides": [
       {
         "type": "title",
         "title": "AI in Healthcare",
         "subtitle": "Transforming Patient Care"
       },
       {
         "type": "content",
         "title": "Key Benefits",
         "bullets": ["Faster diagnosis", "Personalized treatment"]
       }
     ]
   }
   ↓
3. Frontend React Components → Render JSON into visual slides:
   - JSON "type": "title" → Uses <TitleSlide /> component
   - JSON "type": "content" → Uses <ContentSlide /> component
   ↓
4. User sees beautiful slides on screen
```

### Why This Approach?
- ✅ **Safer**: AI can't inject malicious HTML
- ✅ **Consistent**: All slides follow your template designs
- ✅ **Editable**: Easy to modify JSON data
- ✅ **Exportable**: Same JSON works for PDF, PPTX, web view
- ✅ **Fast**: No need to parse/sanitize HTML

---

## Core Features

### Phase 1: MVP (Minimum Viable Product)
1. **AI Content Generation**
   - User inputs: Topic, target audience, slide count, style preference
   - AI generates: **Structured JSON data** (not HTML code)
   - Output: JSON with slide content (title, bullets, image descriptions, etc.)

2. **Slide Templates**
   - 5-10 pre-designed templates (Title, Content, Image+Text, Comparison, Conclusion)
   - Color schemes (5-6 professional palettes)
   - Typography presets

3. **Basic Editor**
   - Text editing for each slide
   - Reorder slides (drag & drop)
   - Delete/duplicate slides
   - Add new blank slides

4. **Export Options**
   - Generate and download as PDF (on-demand, client-side)
   - Generate and download as PowerPoint (.pptx) (on-demand, client-side)
   - Share via unique link (view-only, renders from JSON)
   - **Note**: Presentations stored as JSON in database, exports generated when requested

### Phase 2: Enhanced Features
1. **AI Image Generation**
   - Generate custom images for slides based on content
   - Smart image placement suggestions

2. **Advanced Editor**
   - Rich text formatting (bold, italic, lists)
   - Add charts/graphs (Chart.js)
   - Add icons and shapes
   - Background customization

3. **Collaboration**
   - Save presentations to user account
   - Share edit link with collaborators
   - Version history (using Supabase)

### Phase 3: Premium Features (Future)
1. **AI-Powered Enhancements**
   - Smart layout suggestions
   - Auto-improve content quality
   - Generate speaker notes
   - Tone adjustment (professional, casual, persuasive)

2. **Presentation Modes**
   - Live presentation view
   - Speaker notes panel
   - Audience Q&A integration

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Input Form   │  │ Slide Editor │  │ Preview/     │         │
│  │ (User Ideas) │  │ (Edit JSON)  │  │ Export       │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│         │                  │                   │                 │
│         │                  ▼                   │                 │
│         │         ┌──────────────────┐         │                │
│         │         │ React Templates  │         │                │
│         │         │ (Render JSON     │         │                │
│         │         │  into slides)    │         │                │
│         │         └──────────────────┘         │                │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│              Backend API (Next.js API Routes)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Generate     │  │ Generate     │  │ Fetch JSON   │         │
│  │ JSON Content │  │ Image URLs   │  │ for Export   │         │
│  │ (via AI)     │  │ (via AI)     │  │              │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                  External Services                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Groq API     │  │ Pollinations │  │ Supabase     │         │
│  │ (JSON Data)  │  │ (Image URLs) │  │ (Store JSON) │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘

Data Flow:
1. User input → AI generates JSON data
2. JSON saved to Supabase database
3. React components render JSON as slides
4. User edits → Updates JSON in database
5. Export → Fetch JSON → Generate PDF/PPTX from templates
```

---

## Implementation Roadmap

### Week 1-2: Setup & AI Content Generation
- [ ] Initialize Next.js project with Tailwind
- [ ] Setup Supabase (auth, database)
- [ ] Create database schema (users, presentations, slides)
- [ ] Integrate Groq API for content generation
- [ ] Build input form UI (topic, audience, slide count)
- [ ] Create AI prompt engineering for slide content
- [ ] Test and refine AI output quality

### Week 3-4: Slide Templates & Basic Editor
- [ ] Design 5 slide templates (React components)
- [ ] Implement slide rendering engine
- [ ] Build drag-and-drop slide reordering
- [ ] Add text editing functionality
- [ ] Create color scheme selector
- [ ] Implement slide add/delete/duplicate
- [ ] Add real-time preview

### Week 5-6: Export Functionality
- [ ] Integrate react-pptx for PowerPoint export
- [ ] Implement PDF export (html2canvas + jsPDF)
- [ ] Create shareable link system
- [ ] Build presentation view mode
- [ ] Add download functionality
- [ ] Test exports across different browsers

### Week 7-8: AI Image Generation & Polish
- [ ] Integrate Pollinations.ai or Hugging Face for images
- [ ] Implement smart image suggestion based on content
- [ ] Add loading states and animations
- [ ] Implement error handling
- [ ] Create user dashboard (saved presentations)
- [ ] Add responsive design for mobile
- [ ] Performance optimization

---

## Template Libraries & Resources

### Built-in Template Options (Free)

1. **Reveal.js Themes** (Open Source)
   - 10+ built-in themes (black, white, league, sky, beige, etc.)
   - Easily customizable via CSS
   - **Limitation**: Primarily designed for HTML presentations

2. **React Component Libraries**
   - **shadcn/ui**: Pre-built React components (buttons, cards, dialogs)
   - **Tailwind UI**: Free components (headings, layouts, grids)
   - **Aceternity UI**: Modern animated components (free)
   - **Magic UI**: Beautiful React components (open source)

3. **Build Your Own Templates** (Recommended Approach)
   - Create 10-15 custom slide layouts as React components
   - Use Tailwind CSS for styling (fastest approach)
   - Leverage component libraries for consistency
   - Store template metadata in database

### Recommended Template Structure
```javascript
// Example: 10 reusable slide templates
const SLIDE_TEMPLATES = [
  { id: 'title', name: 'Title Slide', component: TitleSlide },
  { id: 'content', name: 'Content', component: ContentSlide },
  { id: 'two-column', name: 'Two Column', component: TwoColumnSlide },
  { id: 'image-left', name: 'Image Left', component: ImageLeftSlide },
  { id: 'image-right', name: 'Image Right', component: ImageRightSlide },
  { id: 'quote', name: 'Quote', component: QuoteSlide },
  { id: 'section', name: 'Section Break', component: SectionSlide },
  { id: 'comparison', name: 'Comparison', component: ComparisonSlide },
  { id: 'timeline', name: 'Timeline', component: TimelineSlide },
  { id: 'thank-you', name: 'Thank You', component: ThankYouSlide }
];
```

### No Need for External Template Libraries
For this project, building custom templates is better because:
- ✅ Full control over design and layout
- ✅ Optimized for AI-generated content structure
- ✅ Easy to customize and extend
- ✅ No licensing issues
- ✅ Better performance (no heavy library)

---

## Database Schema

```sql
-- Users (handled by Supabase Auth)

-- Presentations (stored as JSON/text only) (stored as JSON/text - no binary files)
CREATE TABLE presentations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  theme VARCHAR(50),
  color_scheme JSONB, -- Color palette
  template_id VARCHAR(50), -- Which template set to use
  metadata JSONB, -- Additional settings (fonts, spacing, etc.)
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  is_public BOOLEAN DEFAULT false,
  share_token VARCHAR(64) UNIQUE
);

-- Slides (all content stored as JSON - images as URLs only)
CREATE TABLE slides (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  presentation_id UUID REFERENCES presentations(id) ON DELETE CASCADE,
  slide_number INTEGER NOT NULL,
  slide_type VARCHAR(50), -- title, content, image, comparison, etc.
  content JSONB NOT NULL, -- {title, subtitle, bullets, notes, imageUrl (external), etc.}
  layout VARCHAR(50), -- Which layout variant to use
  animations JSONB, -- Animation settings
  created_at TIMESTAMP DEFAULT NOW()
);

-- Example slide content JSON:
-- {
--   "title": "Our Vision",
--   "bullets": ["Point 1", "Point 2", "Point 3"],
--   "imageUrl": "https://image.pollinations.ai/prompt/...",
--   "notes": "Speaker notes here",
--   "backgroundColor": "#ffffff",
--   "textColor": "#000000"
-- }

-- AI Generation History (for analytics)
CREATE TABLE generation_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  prompt TEXT NOT NULL,
  slides_generated INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_presentations_user_id ON presentations(user_id);
CREATE INDEX idx_slides_presentation_id ON slides(presentation_id);
```

---

## API Endpoints

### Presentation Generation
```javascript
POST /api/generate/presentation
Body: {
  topic: string,
  audience: string,
  slideCount: number,
  style: 'professional' | 'creative' | 'minimal',
  includeImages: boolean
}
Response: {
  presentationId: string,
  slides: Array<Slide>
}
```

### Image Generation
```javascript
POST /api/generate/image
Body: {
  prompt: string,
  style: string
}
Response: {
  imageUrl: string
}
```

### Export (Generate on-demand)
```javascript
// Client-side generation (no server storage)
POST /api/presentations/:id/export
Body: {
  format: 'pdf' | 'pptx',
  presentationId: string
}
Response: {
  // Returns presentation JSON for client-side generation
  presentation: {...},
  slides: [...]
}
// Note: PDF/PPTX generation happens in browser using
// html2canvas + jsPDF (PDF) or pptxgenjs (PPTX)
```

---

## AI Prompts (Groq API)

### Content Generation Prompt
```javascript
const generateSlideContent = async (topic, audience, slideCount) => {
  const prompt = `You are a professional presentation designer. Create a ${slideCount}-slide presentation about "${topic}" for ${audience}.

⚠️ IMPORTANT: Return ONLY structured JSON data. Do NOT generate HTML, CSS, or code.

For each slide, provide:
1. Slide type (title, content, image, quote, comparison, etc.)
2. Slide title (concise, engaging)
3. Content (bullets, text, quotes)
4. Speaker notes (1-2 sentences)
5. Image description (for AI image generation)

Return ONLY this JSON structure:
{
  "title": "Presentation Title",
  "theme": "professional",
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
      "imagePrompt": "a modern office with AI technology",
      "notes": "Explain each point"
    },
    {
      "slideNumber": 3,
      "type": "image",
      "title": "Visual Example",
      "content": "Brief description or caption",
      "imagePrompt": "detailed image description for AI",
      "notes": "Discuss the visual"
    }
  ]
}

Make it professional, engaging, and visually compelling.`;

  const response = await groq.chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    model: 'llama-3.3-70b-versatile',
    temperature: 0.7,
    response_format: { type: 'json_object' }
  });

  return JSON.parse(response.choices[0].message.content);
};
```

---

## Slide Templates (React Components)

### How Slides Are Rendered

```javascript
// SlideRenderer.jsx - Maps JSON to React components
export const SlideRenderer = ({ slide, colorScheme }) => {
  // Take JSON data and render appropriate component
  switch (slide.type) {
    case 'title':
      return <TitleSlide {...slide} colorScheme={colorScheme} />;
    case 'content':
      return <ContentSlide {...slide} colorScheme={colorScheme} />;
    case 'image':
      return <ImageSlide {...slide} colorScheme={colorScheme} />;
    case 'quote':
      return <QuoteSlide {...slide} colorScheme={colorScheme} />;
    case 'comparison':
      return <ComparisonSlide {...slide} colorScheme={colorScheme} />;
    default:
      return <ContentSlide {...slide} colorScheme={colorScheme} />;
  }
};

// Usage in presentation viewer:
// {slides.map(slide => <SlideRenderer key={slide.id} slide={slide} colorScheme={theme} />)}
```

### Template Structure (React Components)
```javascript
// TitleSlide.jsx - Receives JSON data as props
export const TitleSlide = ({ title, subtitle, colorScheme }) => (
  <div className="slide-container" style={{ background: colorScheme.background }}>
    <h1 style={{ color: colorScheme.primary }}>{title}</h1>
    <p style={{ color: colorScheme.secondary }}>{subtitle}</p>
  </div>
);

// ContentSlide.jsx
export const ContentSlide = ({ title, bullets, colorScheme }) => (
  <div className="slide-container">
    <h2>{title}</h2>
    <ul>
      {bullets.map((bullet, i) => (
        <li key={i}>{bullet}</li>
      ))}
    </ul>
  </div>
);

// ImageSlide.jsx
export const ImageSlide = ({ title, content, imageUrl, colorScheme }) => (
  <div className="slide-container grid-2-col">
    <div>
      <h2>{title}</h2>
      <p>{content}</p>
    </div>
    <img src={imageUrl} alt={title} />
  </div>
);
```

---

## Export Implementation

### PDF Export
```javascript
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export const exportToPDF = async (presentationId) => {
  const slides = document.querySelectorAll('.slide-container');
  const pdf = new jsPDF('landscape', 'px', [1920, 1080]);
  
  for (let i = 0; i < slides.length; i++) {
    const canvas = await html2canvas(slides[i], {
      scale: 2,
      useCORS: true
    });
    
    const imgData = canvas.toDataURL('image/png');
    
    if (i > 0) pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, 0, 1920, 1080);
  }
  
  pdf.save(`presentation-${presentationId}.pdf`);
};
```

### PowerPoint Export
```javascript
import pptxgen from 'pptxgenjs';

export const exportToPPTX = async (slides, colorScheme) => {
  const pptx = new pptxgen();
  
  slides.forEach(slide => {
    const pptxSlide = pptx.addSlide();
    
    // Add title
    pptxSlide.addText(slide.title, {
      x: 0.5, y: 0.5, w: 9, h: 1,
      fontSize: 44, bold: true,
      color: colorScheme.primary
    });
    
    // Add bullets
    if (slide.bullets) {
      pptxSlide.addText(slide.bullets, {
        x: 0.5, y: 2, w: 9, h: 4,
        fontSize: 24,
        bullet: true
      });
    }
    
    // Add image
    if (slide.imageUrl) {
      pptxSlide.addImage({
        path: slide.imageUrl,
        x: 6, y: 2, w: 3, h: 3
      });
    }
  });
  
  pptx.writeFile({ fileName: 'presentation.pptx' });
};
```

---

## Free Service Limits & Workarounds

### Groq API (Free Tier)
- **Limit**: 14,400 requests/day (~600/hour)
- **Strategy**: Cache common topics, implement rate limiting
- **Fallback**: Switch to Hugging Face Inference API

### Pollinations.ai (Image Generation)
- **Limit**: Unlimited (community-supported)
- **No API key required**
- **Endpoint**: `https://image.pollinations.ai/prompt/{your-prompt}`

### Supabase (Free Tier)
- **Database**: 500MB (enough for 50,000+ presentations as JSON)
- **Bandwidth**: 2GB/month
- **Strategy**: Store presentations as compressed JSON, use external image URLs

### Storage Strategy (No File Storage Needed)
- **Presentations**: Stored as JSON text in database
- **Images**: Use Pollinations.ai URLs (external, no storage cost)
- **Exports**: Generated on-demand in browser (not stored)
- **Total Storage Cost**: $0 ✅

---

## Monetization Strategy (Future)

While keeping the core free, you can later add:

1. **Freemium Model**
   - Free: 3 presentations/month, basic templates
   - Pro: Unlimited presentations, premium templates, AI improvements

2. **Export Options**
   - Free: PDF export, watermark on slides
   - Pro: PowerPoint export, remove watermark, HD images

3. **Advanced Features**
   - Free: Basic AI generation
   - Pro: Advanced AI (better quality), collaboration, version history

---

## Development Environment Setup

```bash
# 1. Create Next.js project
npx create-next-app@latest ai-presentation-builder
cd ai-presentation-builder

# 2. Install dependencies
npm install @supabase/supabase-js groq-sdk
npm install framer-motion tailwindcss
npm install react-beautiful-dnd
npm install pptxgenjs jspdf html2canvas
npm install @radix-ui/react-dialog @radix-ui/react-select
npm install lucide-react

# 3. Setup Supabase
# Create account at supabase.com
# Copy credentials to .env.local

# 4. Setup Groq API
# Get free API key from console.groq.com
# Add to .env.local

# 5. Start development
npm run dev
```

---

## Testing Plan

### Unit Tests
- AI content generation quality
- Slide template rendering
- Export functionality (PDF/PPTX)

### Integration Tests
- End-to-end presentation creation flow
- User authentication and data persistence
- Share link generation and access

### Performance Tests
- Load time for AI generation (<5s)
- Export speed (<10s for 10 slides)
- Image generation latency

---

## Success Metrics

1. **Generation Speed**: <5 seconds for 10-slide deck
2. **Export Quality**: Professional-looking slides, HD output
3. **User Satisfaction**: Clean UI, intuitive workflow
4. **Cost**: $0/month for first 1000 users

---

## Next Steps

1. **Start with MVP**: Focus on core content generation + basic editor
2. **Test with real users**: Get feedback on AI quality and UX
3. **Iterate**: Add features based on user requests
4. **Scale**: Optimize as usage grows

---

## Resources

- **Groq API Docs**: https://console.groq.com/docs
- **Pollinations.ai**: https://pollinations.ai
- **Reveal.js**: https://revealjs.com
- **PptxGenJS**: https://gitbrent.github.io/PptxGenJS
- **Supabase Docs**: https://supabase.com/docs
- **Tailwind UI**: https://tailwindui.com (free components)

---

## Estimated Timeline
- **MVP**: 6-8 weeks (part-time)
- **Beta Launch**: 10-12 weeks
- **Full Launch**: 14-16 weeks

**Total Cost: $0** ✅
