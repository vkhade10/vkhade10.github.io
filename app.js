// ════════════════════════════════════════════════════════════════════
// Vinayak Khade portfolio — shared app script
//
// Responsibilities:
//   1. Inject the shared sidebar into every page
//   2. Mark the correct topnav link as active based on current URL
//   3. On the Projects page only: render and filter project cards
// ════════════════════════════════════════════════════════════════════

// ── 1. Inject sidebar ───────────────────────────────────────────────
async function injectSidebar() {
  const slot = document.getElementById('sidebar-slot');
  if (!slot) return;

  try {
    const res = await fetch('/sidebar.html');
    if (!res.ok) throw new Error('sidebar fetch failed');
    slot.outerHTML = await res.text();
  } catch (err) {
    console.warn('Sidebar inject failed; falling back to relative path', err);
    // When opened via file:// or relative-path host, try a relative URL
    try {
      const res = await fetch('sidebar.html');
      if (res.ok) slot.outerHTML = await res.text();
    } catch (e) {
      console.error('Could not load sidebar:', e);
    }
  }
}

// ── 2. Mark active topnav item ──────────────────────────────────────
function markActiveNav() {
  const path = window.location.pathname;
  document.querySelectorAll('.topnav a').forEach(a => {
    const href = a.getAttribute('href') || '';
    const isHome = (href === '/' || href === '/index.html' || href === 'index.html');
    const isCurrentHome = (path === '/' || path.endsWith('/index.html'));
    if (isHome && isCurrentHome) {
      a.classList.add('active');
    } else if (href === '/projects.html' && (path === '/projects.html' || path.startsWith('/projects/'))) {
      // Projects nav item: active for the index page AND any project deep-dive page
      a.classList.add('active');
    } else if (!isHome && href && path.endsWith(href.replace(/^\//, ''))) {
      a.classList.add('active');
    }
  });
}

// ── 3. Projects page: filter logic ──────────────────────────────────
function initProjectsFilter() {
  const resultsEl = document.getElementById('vkResults');
  if (!resultsEl) return; // not on projects page

  const projects = [
    {
      id: 'cml-lab-inventory',
      image: '/cml/lab-inventory/portfolio-label.png',
      title: 'CML Lab Inventory',
      href: '/cml/lab-inventory/',
      desc: 'A phone-friendly pilot for identifying manufacturing tools and stock bins at the point of use. An Excel sample catalog connects each printable QR label to its process, machine, and location.',
      domains: ['manuf', 'sw'],
      functions: ['datapipe']
    },
    {
    id: 'realtime-multimodal-rca',
    image: '/assets/projects/realtime-multimodal-rca/thumb.png',
    title: 'Multi-modal Real-Time Defect Identification & RCA System',
    href: '/projects/real-time-rca.html',
    desc: 'Architecting a closed-loop monitoring system, from custom sensor instrumentation and edge DAQ pipelines to live multi-modal fusion with a process knowledge graph, for physics-grounded defect detection and source identification during printing.',
    domains: ['manuf', 'ml', 'auto'],
    functions: ['am', 'sensing', 'reasoning', 'realtime', 'optimization', 'datapipe']
    },
    {
      id: 'mstfn',
      image: '/assets/projects/mstfn/thumb.png',
      title: 'Sensor-Free Defect Detection using Machine-Intrinsic Data',
      href: '/projects/sensor-free.html',
      desc: 'Deep-learning architectures (MSTFN, CasMSAN) are developed and  time-series augmentation strategies are used to detect defects from machine data already on the firmware for enabling low-cost process monitoring.',
      domains: ['manuf', 'ml'],
      functions: ['am', 'inference', 'realtime', 'optimization', 'datapipe']
    },
    {
      id: 'gcode-rca',
      image: '/assets/projects/gcode-rca/thumb.png',
      title: 'G-code Analysis for Defect Prediction & Mitigation',
      href: '/projects/gcode-rca.html',
      desc: 'A Gramian Angular Field + CNN model is built to predict defect-inducing G-code patterns before printing begins, catching failures invisible to sensor-based monitoring.',
      domains: ['manuf', 'ml'],
      functions: ['am', 'inference', 'reasoning']
    },
    {
      id: 'feasibility-kg',
      image: '/assets/projects/feasibility-kg/thumb.png',
      title: 'AM Feasibility & Decision-Support System',
      href: '/projects/feasibility-kg.html',
      desc: 'A knowledge-graph-driven decision-support system with an NLP pipeline grounded in ISO/ASTM 52900 is designed to catch infeasible print specifications before fabrication and enable selection of optimal process settings.',
      domains: ['manuf', 'ml', 'sw'],
      functions: ['am', 'reasoning', 'nlp', 'datapipe']
    },
    {
      id: 'pdm-injection',
      image: '/assets/projects/pdm-injection/thumb.png',
      title: 'Data-Driven Predictive Maintenance for Injection Molding',
      href: '/projects/pdm-im.html',
      desc: 'Six OPC UA sensor streams were integrated with PCA and XGBoost to predict mold-temperature anomalies and prevent unplanned downtime in injection molding.',
      domains: ['manuf', 'ml', 'auto'],
      functions: ['im', 'inference', 'sensing', 'realtime']
    },
    {
      id: 'reqcity',
      image: '/assets/projects/reqcity/thumb.png',
      title: 'ReqCity — 3D City Visualization for System Requirements Verification',
      href: '/projects/reqcity.html',
      desc: 'A 3D city-metaphor visualization with an NLP pipeline grounded in 42 INCOSE rules is designed to enable efficient verification of system requirements against ISO/IEC/IEEE 29148.',
      domains: ['sw', 'ml'],
      functions: ['nlp', 'reasoning', 'datapipe']
    },
    {
    id: 'requirements-engineering',
    image: '/assets/projects/requirements-engineering/thumb.png',
    title: 'Requirements Elicitation & Computational Representation',
    desc: 'Various elicitation techniques and computational methods are explored to improve how system requirements are generated and traced.',
    details: {
      bullets: [
        'Conducted a controlled experimental study with 25 senior ME teams comparing gamified vs. plain requirements-elicitation interfaces; observed 41% volume increase and promising gains in variety, novelty, or completeness.',
        'Explored network graphs to model requirement interdependencies using keyword similarity (LSA + SVD), semantic similarity (Sentence-BERT), and contextual proximity (document-tree distance); for enabling traceable, machine-readable change-impact analysis.',
        'Coded a quality assessment scheme (κ = 0.83) across four dimensions: quantity, variety, novelty, completeness; using GloVe embeddings, soft cosine similarity, and grammatical parsing.'
      ],
      skills: 'experimental design, LSA, SVD, Sentence-BERT, GloVe, cosine similarity, document-tree distance, Web-based UI, requirements engineering',
      links: {
        label: 'See relevant papers',
        items: [
          { text: 'IMECE 2022',  href: '/publications.html#pub-gamification'  },
          { text: 'SAE 2023',    href: '/publications.html#pub-mission-reqs' }
        ]
      }
    },
    figures: [
      '/assets/projects/requirements-engineering/SemanticsGraph.png',
      '/assets/projects/requirements-engineering/GamificationStudy.png',
      '/assets/projects/requirements-engineering/REStudy_results.png'
    ],
    domains: ['sw', 'ml'],
    functions: ['nlp', 'reasoning', 'optimization', 'datapipe']
    },
    {
      id: 'deep-orange',
      image: '/assets/projects/deep-orange/thumb.png',
      title: 'Deep Orange 11 — Multi-Material Vehicle Structure',
      desc: 'A complete development cycle of an adhesively bonded CFRP + 3D-printed metal body sub-structure for an L4 autonomous concept vehicle built in partnership with Honda R&D Americas and ExxonMobil.',
      details: {
        bullets: [
          'Led structural and modal analysis of a CFRP + 3D-printed metal multi-material body sub-structure for an L4 autonomous concept vehicle, in partnership with Honda R&D Americas and ExxonMobil.',
          'Performed FEA in HyperMesh/OptiStruct against FMVSS load cases (frontal, side, roof crush) and conducted modal analysis to validate sub-structure stiffness against vehicle-level targets.',
          'Contributed to VARTM lay-up and bonded-joint development for adhesively joined CFRP panels, supporting the full design-fabricate-test cycle of the prototype vehicle.',
          'Worked with the interiors team to design and fabricate 3D-printed interior panels for the prototype vehicle.'
        ],
        skills: 'HyperMesh, OptiStruct, FEA, Siemens NX, SolidWorks, FMVSS, modal analysis, CFRP, VARTM, adhesive bonding, multi-material design, structural validation',
        links: {
          label: 'Program page',
          items: [
            { text: 'Deep Orange (Clemson CU-ICAR)', href: 'https://cuicar.com/deep-orange/' }
          ]
        }
      },
      figures: [
        '/assets/projects/deep-orange/Picture1.png',
        '/assets/projects/deep-orange/001.png',
        '/assets/projects/deep-orange/3D printing interior panels.png',
        '/assets/projects/deep-orange/roof01_edited.jpg'
      ],
      domains: ['manuf'],
      functions: ['composites', 'am', 'mechanical']
    },
    {
      id: 'mock-tooling',
      image: '/assets/projects/mock-tooling/thumb.png',
      title: 'FFF + SLA Mock Tool for Early-Stage HP-RTM',
      desc: 'Development of hybrid FFF + SLA mock tooling with transparent inserts to enable lay-up validation in HP-RTM of a carbon-fiber bicycle frame.',
      details: {
        bullets: [
          'Contributed to development of a hybrid FFF + SLA mock tool with transparent SLA inserts for high-pressure resin transfer molding (HP-RTM) of a carbon-fiber bicycle frame, enabling lay-up validation before final tool fabrication.',
          'Assisted in the fabrication of FFF and SLA components for the mock tool, including the design of transparent inserts for resin flow visualization.',
          'The mock tool enabled cost reduction in tool iterations by replacing the conventional all-aluminum prototype tool with a polymer-based mock for early-stage validation rounds.'
        ],
        skills: 'SolidWorks, FFF, SLA, HP-RTM, CFRP lay-up, tool design, rapid prototyping, hybrid additive manufacturing'
      },
      figures: [
        '/assets/projects/mock-tooling/Picture9.png',
        '/assets/projects/mock-tooling/SLA.jpg',
        '/assets/projects/mock-tooling/FDM.jpg'
      ],
      domains: ['manuf'],
      functions: ['composites', 'am', 'mechanical']
    },
    {
      id: 'pa66-bolster',
      image: '/assets/projects/pa66-bolster/thumb.png',
      title: 'Carbon Fiber PA 6/6 Front-End Bolster',
      desc: 'Material substitution of steel-to-PA66-SCF40 for an automotive front-end bolster is performed using FEA and injection-molding process simulation.',
      details: {
        bullets: [
          'Performed steel-to-PA66-SCF40 material substitution for an automotive front-end bolster, achieving 51% weight reduction while retaining structural performance under crash and stiffness load cases.',
          'Conducted FEA in HyperMesh / OptiStruct to verify structural integrity, and ran iterations of Moldex3D injection-molding process simulation to optimize gate location, fill patterns, and warpage.',
          'Performed coupon tests to validate the material substitution and develop material cards to feed into the structural FEA, ensuring that the PA66-SCF40 composite maintained the required mechanical properties under the expected loading conditions.'
        ],
        skills: 'HyperMesh, OptiStruct, Moldex3D, FEA, injection molding simulation, fiber-reinforced composites, material substitution, lightweighting, structural optimization'
      },
      figures: [
        '/assets/projects/pa66-bolster/FEB_CAD.png',
        '/assets/projects/pa66-bolster/pa66utm.png',
        '/assets/projects/pa66-bolster/FEB stress.png'
      ],
      domains: ['manuf'],
      functions: ['composites', 'im', 'mechanical', 'optimization']
    },
    {
      id: 'm1a1-hub',
      image: '/assets/projects/m1a1-hub/thumb.png',
      title: 'M1A1 Abrams Wheel Hub Optimization using RSM & PSO',
      desc: 'Multi-objective optimization of M1A1 Abrams tank road wheel hub is performed using Response Surface Methodology and Particle Swarm Optimization.',
      details: {
        bullets: [
          'Developed a multi-objective optimization of an M1A1 Abrams road-wheel hub balancing manufacturing cost against fatigue life, using Response Surface Methodology to build a regression surface (R² = 1.0) and Particle Swarm Optimization for global search (converged in 26 iterations).',
          'Built the optimization workflow in modeFrontier and MATLAB, coupling parametric CAD geometry with FEA-derived fatigue estimates to generate the design-of-experiments dataset.',
          'Resolved the cost-vs-fatigue trade-off by identifying Pareto-optimal hub geometries that satisfied both performance and manufacturability constraints.'
        ],
        skills: 'modeFrontier, MATLAB, Response Surface Methodology, Particle Swarm Optimization, multi-objective optimization, fatigue analysis, design of experiments, Pareto analysis'
      },
      figures: [
      '/assets/projects/m1a1-hub/CAD_FEA.png',
      '/assets/projects/m1a1-hub/Pareto.png',
      '/assets/projects/m1a1-hub/PSO.png'
      ],
      domains: ['manuf'],
      functions: ['mechanical', 'optimization']
    },
    {
      id: 'battery-change',
      image: '/assets/projects/battery-change/thumb.jpg',
      title: 'Battery Change Process Improvement (Bed Bath & Beyond)',
      desc: 'Utilization of FMEA, capability studies, and 5S at Bed Bath & Beyond to reduce power-industrial-truck battery-change time.',
      details: {
        bullets: [
          'Contributed to a Lean Six Sigma team engagement at Bed Bath & Beyond addressing power-industrial-truck battery-change downtime, reducing change-out time from 16–36 minutes to under 7 minutes per unit.',
          'Conducted root-cause analysis using FMEA and process capability studies; identified and resequenced the top three bottlenecks in the battery-change workflow.',
          'Applied 5S workplace organization and time-trial logging to standardize the new process, with operator training and visual aids to sustain the improvement after the engagement ended.'
        ],
        skills: 'Lean Six Sigma, FMEA, process capability, 5S, time studies, MiniTab, root-cause analysis, workplace standardization, industrial engineering, Hypothesis testing'
      },
      figures: [
      '/assets/projects/battery-change/5S.png',
      '/assets/projects/battery-change/FMEA.png',
      '/assets/projects/battery-change/Hypothesis testing roadmap.png',
      '/assets/projects/battery-change/Graphical summary.png'
      ],
      domains: ['manuf'],
      functions: ['optimization']
    }
  ];

  const domainLabels = {
    manuf: 'Manufacturing',
    ml:    'Applied ML/AI',
    auto:  'Automation & Mechatronics',
    sw:    'Software Systems & Visualization'
  };

  const functionLabels = {
    am:           'Additive Manufacturing',
    im:           'Injection Molding',
    composites:   'Composites Manufacturing',
    mechanical:   'Mechanical Design & Analysis',
    sensing:      'Sensing & Instrumentation',
    inference:    'Inference & Prediction',
    reasoning:    'Reasoning & Decision Support',
    optimization: 'Process Optimization & DoE',
    realtime:     'Real-time Systems & Edge Computing',
    datapipe:     'Data Pipelines & Visualization',
    nlp:          'NLP & Text Analytics'
  };


  const activeDomain = new Set();
  const activeFunction = new Set();
  const countEl = document.getElementById('vkCount');
  const clearBtn = document.getElementById('vkClear');

  function renderTags(p) {
    const domainChips = p.domains.map(d =>
      `<span class="tag domain">${domainLabels[d]}</span>`
    ).join('');
    const functionChips = p.functions.map(f => {
      const matched = activeFunction.has(f) ? ' matched' : '';
      return `<span class="tag${matched}">${functionLabels[f]}</span>`;
    }).join('');
    const divider = (p.domains.length && p.functions.length)
      ? '<span class="tag-divider"></span>' : '';
    return domainChips + divider + functionChips;
  }

  function renderCard(p) {
    // Decide title mode: full-page link, inline-expand, or plain text.
    let titleMarkup;
    if (p.href) {
      titleMarkup = `
        <a href="${p.href}" class="project-title-link">
          <h3 class="project-title">${p.title}<span class="project-title-affordance">↗</span></h3>
        </a>`;
    } else if (p.details) {
      titleMarkup = `
        <button type="button" class="project-toggle" aria-expanded="false" data-toggle="${p.id}">
          <h3 class="project-title">${p.title}<span class="project-title-affordance chevron">▾</span></h3>
        </button>`;
    } else {
      titleMarkup = `<h3 class="project-title">${p.title}</h3>`;
    }

    const thumbMarkup = p.image
      ? `<img src="${p.image}" alt="" loading="lazy">`
      : '';

    const detailsMarkup = p.details
      ? renderDetails(p)
      : '';

    return `
      <article class="project" data-id="${p.id}">
        <div class="project-card-row">
          <div class="project-thumb">${thumbMarkup}</div>
          <div class="project-body">
            <div class="project-header">
              ${titleMarkup}
            </div>
            <p class="project-desc">${p.desc}</p>
            <div class="project-meta">
              <div class="tags">${renderTags(p)}</div>
            </div>
          </div>
        </div>
        ${detailsMarkup}
      </article>
    `;
  }

  function renderDetails(p) {
    const d = p.details;

    // Figures → compact carousel (no auto-play, no dots)
    const figs = p.figures || [];
    const slidesMarkup = figs.map((src, i) => `
      <div class="mini-carousel-slide${i === 0 ? ' active' : ''}" data-slide="${i}">
        <img src="${src}" alt="" loading="lazy">
      </div>
    `).join('');

    const carouselMarkup = figs.length > 0 ? `
      <div class="mini-carousel${figs.length === 1 ? ' single-figure' : ''}" data-mini-carousel="${p.id}">
        <div class="mini-carousel-viewport">
          ${slidesMarkup}
        </div>
        <div class="mini-carousel-controls">
          <button type="button" class="mini-carousel-btn" data-mini-prev>Prev</button>
          <span class="mini-carousel-counter">1 / ${figs.length}</span>
          <button type="button" class="mini-carousel-btn" data-mini-next>Next</button>
        </div>
      </div>
    ` : '';

    // Bullets
    const bulletsMarkup = (d.bullets || []).map(b => `<li>${b}</li>`).join('');

    // Skills line
    const skillsMarkup = d.skills ? `
      <div class="project-details-skills">
        <span class="project-details-skills-label">Skills</span>${d.skills}
      </div>
    ` : '';

    // Links row
    let linksMarkup = '';
    if (d.links && d.links.items && d.links.items.length) {
      const linksHtml = d.links.items
        .map(it => `<a href="${it.href}">${it.text}</a>`)
        .join('<span class="project-details-links-sep">·</span>');
      const label = d.links.label || 'See more';
      linksMarkup = `
        <div class="project-details-links">
          <span class="project-details-links-label">${label} →</span>${linksHtml}
        </div>
      `;
    }

    return `
      <div class="project-details" data-details-for="${p.id}">
        <div class="project-details-inner">
          <div class="project-details-grid">
            <div class="project-details-figures">${carouselMarkup}</div>
            <div class="project-details-body">
              <ul class="project-details-bullets">${bulletsMarkup}</ul>
              ${skillsMarkup}
              ${linksMarkup}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function wireInlineExpansions() {
    // Expand/collapse toggle handlers
    document.querySelectorAll('.project-toggle').forEach(btn => {
      if (btn.dataset.wired === '1') return;
      btn.dataset.wired = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const article = btn.closest('.project');
        const willExpand = !article.classList.contains('expanded');
        // Auto-collapse any other expanded card
        document.querySelectorAll('.project.expanded').forEach(other => {
          if (other !== article) {
            other.classList.remove('expanded');
            const otherBtn = other.querySelector('.project-toggle');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          }
        });
        article.classList.toggle('expanded', willExpand);
        btn.setAttribute('aria-expanded', String(willExpand));
      });
    });

    // Mini-carousel prev/next handlers
    document.querySelectorAll('.mini-carousel').forEach(carousel => {
      if (carousel.dataset.wired === '1') return;
      carousel.dataset.wired = '1';
      const slides = carousel.querySelectorAll('.mini-carousel-slide');
      const counter = carousel.querySelector('.mini-carousel-counter');
      const prevBtn = carousel.querySelector('[data-mini-prev]');
      const nextBtn = carousel.querySelector('[data-mini-next]');
      let cur = 0;
      const n = slides.length;
      if (n <= 1) return;
      function show(i) {
        cur = ((i % n) + n) % n;
        slides.forEach((s, idx) => s.classList.toggle('active', idx === cur));
        if (counter) counter.textContent = `${cur + 1} / ${n}`;
      }
      prevBtn.addEventListener('click', () => show(cur - 1));
      nextBtn.addEventListener('click', () => show(cur + 1));
    });
  }



  function matchesFilters(p) {
    // AND logic within each category — every selected tag must match
    for (const d of activeDomain) {
      if (!p.domains.includes(d)) return false;
    }
    for (const f of activeFunction) {
      if (!p.functions.includes(f)) return false;
    }
    return true;
  }

  function render() {
    const filtered = projects.filter(matchesFilters);
    const anyFilter = activeDomain.size > 0 || activeFunction.size > 0;

    resultsEl.innerHTML = filtered.length
      ? filtered.map(renderCard).join('')
      : `<div class="empty">No projects match this combination. Try removing a filter.</div>`;

    if (anyFilter) {
      countEl.textContent = `${filtered.length} of ${projects.length} project${projects.length === 1 ? '' : 's'}`;
      clearBtn.disabled = false;
    } else {
      countEl.textContent = `${projects.length} project${projects.length === 1 ? '' : 's'}`;
      clearBtn.disabled = true;
    }

    document.querySelectorAll('.pill').forEach(pill => {
      const set = pill.dataset.type === 'domain' ? activeDomain : activeFunction;
      pill.classList.toggle('active', set.has(pill.dataset.value));
    });
  }

  document.querySelectorAll('.pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const set = pill.dataset.type === 'domain' ? activeDomain : activeFunction;
      const v = pill.dataset.value;
      if (set.has(v)) set.delete(v); else set.add(v);
      render();
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      activeDomain.clear();
      activeFunction.clear();
      render();
    });
  }

  render();
  wireInlineExpansions();
}

// ── Boot ────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  await injectSidebar();
  markActiveNav();
  initProjectsFilter();
});
