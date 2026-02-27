/**
 * Generate modern portfolio HTML with provided data
 */
/**
 * Get distinct theme configurations
 */
const getThemeConfig = (theme) => {
    const themes = {
        modern: {
            bg: "bg-[#050505]",
            text: "text-neutral-300",
            accent: "text-blue-400",
            border: "border-white/5",
            cardBg: "bg-[#111]",
            gradient: "from-neutral-800 to-neutral-900", // Corrected from instruction
            heroGradient: "from-blue-500/20 to-purple-500/20", // Corrected from instruction
            fontHead: "'Space Grotesk', sans-serif",
            fontBody: "'Plus Jakarta Sans', sans-serif"
        },
        minimal: {
            bg: "bg-white",
            text: "text-neutral-600",
            accent: "text-black",
            border: "border-neutral-200",
            cardBg: "bg-neutral-50",
            gradient: "from-neutral-200 to-transparent",
            heroGradient: "from-gray-100 to-white",
            fontHead: "'Inter', sans-serif",
            fontBody: "'Inter', sans-serif"
        },
        warm: {
            bg: "bg-[#0f0a0a]",
            text: "text-stone-300",
            accent: "text-orange-400",
            border: "border-orange-500/10",
            cardBg: "bg-[#1a1515]",
            gradient: "from-orange-500/20 to-red-500/20",
            heroGradient: "from-orange-900/20 to-transparent",
            fontHead: "'Syne', sans-serif",
            fontBody: "'Outfit', sans-serif"
        }
    };
    return themes[theme] || themes.modern;
};

/**
 * Generate modern portfolio HTML with provided data and theme
 */
const getModernPortfolioTemplate = (data, theme = 'modern') => {
    const { personal, hero, about, projects, skills, contact } = data;
    const t = getThemeConfig(theme);

    // Font Import Logic
    const fontLinks = {
        modern: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Space+Grotesk:wght@500;700&display=swap",
        minimal: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;800&display=swap",
        warm: "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;700&family=Syne:wght@400;700;800&display=swap"
    };

    // Map projects to HTML
    const projectsHtml = projects.map(p => `
    <article class="group relative ${t.cardBg} border ${t.border} rounded-2xl overflow-hidden hover:border-opacity-50 transition-all duration-500 hover:-translate-y-1 shadow-lg">
      <div class="h-48 bg-gradient-to-br ${t.gradient} border-b ${t.border} relative overflow-hidden group-hover:scale-[1.02] transition-transform duration-700">
        <div class="absolute inset-0 flex items-center justify-center opacity-20 select-none text-6xl font-bold">
          ${p.title.charAt(0)}
        </div>
      </div>
      <div class="p-6">
        <div class="flex justify-between items-start mb-4">
          <h3 class="text-xl font-bold ${theme === 'minimal' ? 'text-black' : 'text-white'} group-hover:${t.accent} transition-colors">${p.title}</h3>
          <span class="text-xs font-mono border ${t.border} px-2 py-1 rounded-full opacity-70">${p.year || '2024'}</span>
        </div>
        <p class="text-sm mb-6 line-clamp-3 opacity-80">${p.description}</p>
        <div class="flex flex-wrap gap-2 mb-6">
          ${p.technologies.slice(0, 3).map(Tech => `<span class="text-xs bg-opacity-10 bg-current px-2 py-1 rounded border border-current border-opacity-10">${Tech}</span>`).join('')}
        </div>
        <a href="#" class="inline-flex items-center text-sm font-medium ${t.accent} hover:opacity-80 transition-opacity">
          View Project 
          <svg class="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
        </a>
      </div>
    </article>
  `).join('');

    // Map skills to HTML tags
    const skillsHtml = skills.map(s => `
    <span class="px-6 py-3 bg-neutral-900 border border-white/10 rounded-full text-neutral-300 font-medium hover:border-blue-500/50 hover:text-blue-400 hover:bg-blue-500/5 transition-all duration-300 cursor-default">
      ${s}
    </span>
  `).join('');

    return `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${personal.name} | ${personal.role}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="${fontLinks[theme] || fontLinks.modern}" rel="stylesheet">
    <style>
        body { font-family: ${t.fontBody}; }
        h1, h2, h3, h4, .font-heading { font-family: ${t.fontHead}; }
        .glass-card { background: rgba(255, 255, 255, 0.03); backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.05); }
        .grid-bg { background-image: radial-gradient(currentColor 1px, transparent 1px); background-size: 32px 32px; opacity: 0.1; }
        @keyframes float { 0% { transform: translateY(0px); } 50% { transform: translateY(-20px); } 100% { transform: translateY(0px); } }
        .animate-float { animation: float 6s ease-in-out infinite; }
    </style>
</head>
<body class="${t.bg} ${t.text} antialiased transition-colors duration-500">
    
    <!-- Navbar -->
    <nav class="fixed w-full z-50 top-0 backdrop-blur-md border-b ${t.border}">
        <div class="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
            <a href="#" class="text-xl font-bold font-heading tracking-tight hover:opacity-80">${personal.name}.</a>
            <a href="#contact" class="px-5 py-2.5 bg-current text-white mix-blend-difference text-sm font-bold rounded-full hover:opacity-90 transition-opacity">Let's Talk</a>
        </div>
    </nav>

    <!-- Hero Section -->
    <section class="min-h-screen flex items-center justify-center pt-20 relative overflow-hidden">
        <div class="absolute inset-0 grid-bg"></div>
        <div class="absolute inset-0 bg-gradient-to-b ${t.heroGradient}"></div>
        
        <div class="max-w-5xl px-6 relative z-10 text-center">
            <div class="inline-block px-3 py-1 rounded-full border ${t.border} text-xs mb-8">
                <span class="w-2 h-2 rounded-full bg-green-500 inline-block mr-2 animate-pulse"></span>
                Open to work
            </div>
            
            <h1 class="text-6xl md:text-8xl font-bold mb-8 tracking-tight font-heading leading-tight">
                ${hero.headline}
            </h1>
            
            <p class="text-xl md:text-2xl opacity-70 max-w-2xl mx-auto mb-10">
                ${hero.subheadline}
            </p>
            
            <div class="flex flex-col md:flex-row gap-4 justify-center">
                <a href="#projects" class="px-8 py-4 bg-current text-${theme === 'minimal' ? 'white' : 'black'} font-bold rounded-full hover:scale-105 transition-transform mix-blend-difference">View Selected Work</a>
            </div>
        </div>
    </section>

    <!-- About -->
    <section id="about" class="py-32 px-6 max-w-7xl mx-auto">
       <div class="grid md:grid-cols-2 gap-12 items-center">
          <div class="text-8xl font-bold opacity-5 font-heading">BIO</div>
          <div class="text-lg leading-relaxed space-y-6">
             ${about.text.split('\n').map(p => `<p>${p}</p>`).join('')}
          </div>
       </div>
    </section>

    <!-- Projects -->
    <section id="projects" class="py-32 px-6 max-w-7xl mx-auto border-t ${t.border}">
        <div class="flex justify-between items-end mb-16">
            <h2 class="text-5xl font-bold font-heading">Featured Works</h2>
        </div>
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            ${projectsHtml}
        </div>
    </section>

    <!-- Skills -->
    <section class="py-20 border-y ${t.border} overflow-hidden">
        <div class="flex gap-8 animate-marquee whitespace-nowrap">
            ${skills.map(s => `<span class="text-4xl font-bold opacity-30 font-heading mx-4">${s}</span>`).join('')}
            ${skills.map(s => `<span class="text-4xl font-bold opacity-30 font-heading mx-4">${s}</span>`).join('')}
        </div>
        <style>.animate-marquee { animation: marquee 20s linear infinite; } @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }</style>
    </section>

    <!-- Contact -->
    <section id="contact" class="py-32 px-6 text-center">
        <h2 class="text-6xl font-bold mb-8 font-heading">Let's Connect</h2>
        <p class="text-xl opacity-60 mb-12 max-w-2xl mx-auto">${contact.message}</p>
        <a href="mailto:${personal.email}" class="text-3xl md:text-5xl font-bold border-b-2 border-current hover:${t.accent} transition-colors pb-2">
            ${personal.email}
        </a>
    </section>

    <footer class="py-8 text-center opacity-40 text-sm border-t ${t.border}">
        © ${new Date().getFullYear()} ${personal.name}
    </footer>
</body>
</html>`;
};

module.exports = { getModernPortfolioTemplate };
