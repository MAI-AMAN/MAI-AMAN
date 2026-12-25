// Everything written inside the drawings. Edit this, then run: npm install && npm run build
export default {
  hero: {
    name: 'Aman Prasad',
    before: 'I build', circled: 'AI agents', line2: 'and full-stack web apps.',
    small: "AI & Data Science @ CMRIT '27  ·  Bengaluru, India",
    note: { title: 'Linkling', detail: 'eats my links' },
    alt: "Hey, I'm Aman Prasad. I build AI agents and full-stack web apps. AI and Data Science at CMR Institute of Technology, class of 2027, Bengaluru, India. Now building Linkling, a Mac mascot that eats my links.",
  },
  stats: {
    items: [
      ['2nd prize', 'Polaris x OpenSwarm Hackathon'],
      ['IEEE Xplore', 'published paper, 2026'],
      ['4th place', 'Inventron Hackathon, KLE Tech'],
    ],
    alt: '2nd prize at the Polaris x OpenSwarm Hackathon. Paper published on IEEE Xplore in 2026. 4th place at the Inventron Hackathon, KLE Technological University.',
  },
  // [label, devicon name] shows a logo; [label] alone gets the row's colour.
  tech: [
    ['languages', 'yellow', [['Python', 'python'], ['JavaScript', 'javascript'], ['TypeScript', 'typescript'], ['SQL']]],
    ['backend', 'green', [['FastAPI', 'fastapi'], ['Flask', 'flask'], ['REST APIs']]],
    ['frontend', 'blue', [['React', 'react'], ['Next.js', 'nextjs'], ['Tailwind CSS', 'tailwindcss'], ['HTML', 'html5'], ['CSS', 'css3']]],
    ['ai / ml', 'violet', [['Scikit-learn', 'scikitlearn'], ['Pandas', 'pandas'], ['NumPy', 'numpy'], ['XGBoost'], ['AI Agents']]],
    ['data', 'red', [['PostgreSQL', 'postgresql'], ['MySQL', 'mysql'], ['MongoDB', 'mongodb']]],
    ['tools + testing', 'green', [['Git', 'git'], ['GitHub', 'github'], ['Linux', 'linux'], ['Jupyter', 'jupyter'], ['pytest', 'pytest']]],
  ],
};
