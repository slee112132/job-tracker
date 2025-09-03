// server/src/policies/topic.js
// Simple, fast allow-list check for "job search" topics.
// You can extend with env var AI_EXTRA_TERMS="grad school, visas" etc.

const BASE_TERMS = [
    // core tasks
    'job','jobs','role','position','opening','application','apply','applicant','posting',
    'resume','cv','cover letter','portfolio','linkedin','ats','screening',
    'interview','phone screen','onsite','behavioral','star method','system design',
    'take home','coding challenge','leetcode','big o','data structures','algorithms',
    'recruiter','hiring manager','requisition','hr','recruiting','referral','networking',
    'offer','counteroffer','salary','compensation','negotiation','benefits','start date',
    'intern','internship','co-op','new grad','junior','entry level','career',
    'follow up','thank you email','outreach email','cold email','networking message','company',

     // application flow & pipeline
    'job search','job hunt','hiring','hiring process','pipeline','shortlist','shortlisted',
    'screening call','recruiter screen','technical screen','panel interview','pair programming',
    'whiteboard','case study','case interview','portfolio review','debrief','hiring committee',
    'bar raiser','assessment','aptitude test','psychometric test','take-home','pairing session',
    'scheduling','reschedule','availability','calendar','calendly','zoom','google meet','teams',

    // docs & checks
    'job description','jd','requirements','qualifications','responsibilities',
    'references','reference check','background check','drug test','offer letter',
    'acceptance letter','resignation','resignation letter','two weeks notice','notice period',

    // roles & titles
    'swe','sde','software engineer','frontend','front end','backend','back end','full stack',
    'data scientist','data analyst','data engineer','machine learning','ml engineer',
    'devops','sre','site reliability','qa','quality assurance','test engineer',
    'security engineer','ios','android','mobile','platform','tpm','technical program manager',
    'pm','product manager','program manager','project manager',

    // boards, ats & hr tools
    'indeed','glassdoor','levels.fyi','wellfound','angellist','hired','ziprecruiter','handshake',
    'greenhouse','lever','workday','icims','taleo','smartrecruiters','bamboohr',
    'github','gitlab','bitbucket',

    // statuses & comms
    'shortlisted','withdrawn','declined','accepted','ghosted','follow-up','thank-you note',
    'informational interview','coffee chat','networking call','intro email',

    // work arrangement
    'remote','hybrid','relocation','commute','on-site','onsite',

    // employment type
    'full time','part time','contract','contractor','w-2','1099','c2c','corp to corp','hourly','rate',

    // compensation & perks
    'base salary','base pay','pay band','pay range','tc','total compensation',
    'equity','stock','stock options','options','rsu','restricted stock units','vesting','cliff',
    'signing bonus','relocation bonus','bonus','annual bonus','performance bonus',
    '401k','401(k)','match','espp','employee stock purchase plan','pto','paid time off',
    'vacation','sick leave','holidays','health insurance','dental','vision','benefits',

    // leveling & career
    'level','leveling','ic','individual contributor','manager track','career ladder',
    'promotion','performance review','probation','probationary period','onboarding','orientation',

    // visas & work authorization
    'work authorization','work permit','sponsorship','visa','h-1b','h1b','o-1','l-1','tn','e-3',
    'opt','cpt','stem opt','ead','green card','permanent resident',

    // campus & early career
    'campus recruiting','career fair','info session','on-campus recruiting','ocr','return offer'
  ];
  
  // Allow project-specific terms via env (comma separated)
  const EXTRA = (process.env.AI_EXTRA_TERMS || '')
    .split(',')
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);
  
  const TERMS = [...new Set([...BASE_TERMS, ...EXTRA])];
  
  function normalize(s) {
    return (s || '').toLowerCase();
  }
  
  // Return true if any allow-listed term appears in the text
  export function isOnTopic(text) {
    const t = normalize(text);
    if (!t) return false;
    // very short prompts are often off-topic (“hey”, “hi”)
    if (t.length < 3) return false;
  
    return TERMS.some(term => t.includes(term));
  }
  