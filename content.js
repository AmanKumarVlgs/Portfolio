// Replace this sample profile, work history and project copy before publishing.
const profile = {
  name: 'Aman Kumar',
  role: 'Product Designer',
  location: 'India',
  email: '', // Set your address to enable email and copy actions.
  available: true,
  intro: 'I turn complex problems into simple, playful digital experiences.',
  about: 'I like figuring out where people get stuck. Sometimes the fix is a different flow. Sometimes it’s changing the three words on a button. I sketch, prototype and test both.',
  interests: 'Away from Figma, I collect old tech, draw pixel art and look for new walking trails.',
  skills: ['User research', 'Interaction design', 'Prototyping', 'Design systems', 'Usability testing'],
  tools: ['Figma', 'FigJam', 'HTML', 'CSS', 'JavaScript']
};
const jobs = [
  ['2024 – Present', 'Orbit', 'Product Designer', 'I design mobile finance tools, from the first account setup to the dashboard people use every day. I also maintain the team’s chart components.'],
  ['2022 – 2024', 'Crumb', 'UI/UX Designer', 'I worked with restaurant teams and engineers to simplify ordering, menu customization and pickup on mobile.'],
  ['2020 – 2022', 'Trailhead', 'Junior Designer', 'I designed trail search and route previews for a hiking community and helped test prototypes outdoors.']
];
const projects = [
  {
    id:'orbit', title:'Orbit', type:'Fintech', platform:'Mobile app', year:2025,
    goal:'Make daily portfolio changes easy to understand.',
    problem:'The dashboard showed account value and market movement as one number. A deposit looked like investment growth, leaving people unsure how their investments had performed.',
    process:'I mapped three scenarios on paper — a deposit, a price change and a day with both. I tried a tabbed chart first, but switching views made it hard to compare the numbers.',
    solution:'The new dashboard shows the balance first and separates deposits from market returns underneath. Selecting a date range updates every figure together.',
    test:'Ask someone to explain why a balance increased on a day when prices fell. Check whether they can identify both the deposit and the loss without opening a calculator.'
  },
  {
    id:'crumb', title:'Crumb', type:'Food delivery', platform:'Mobile app', year:2023,
    goal:'Help hungry customers repeat a favorite order.',
    problem:'Returning customers had to rebuild every meal from scratch. Saved orders also broke when the restaurant changed a side or took a topping off the menu.',
    process:'I walked through recent orders with different combinations of missing items. A one-tap reorder was fast until it silently dropped an ingredient.',
    solution:'A repeat-order card restores the last meal. A review screen highlights only the choices that need attention and shows the updated total before checkout.',
    test:'Give a returning customer a saved meal with an unavailable side. Watch whether they notice the substitution and understand the new total before paying.'
  },
  {
    id:'trail', title:'Trailhead', type:'Outdoors', platform:'Web app', year:2021,
    goal:'Find a hike that fits the time you have.',
    problem:'A short trail with a steep climb can take longer than a flat loop. Distance alone left hikers guessing whether they would be back before sunset.',
    process:'I compared a map-first layout with a list of route summaries. The map helped with location, while cards made it easier to compare climbing time and difficulty.',
    solution:'Linked cards and map markers show each route’s estimated duration, elevation gain and trailhead. A time filter keeps suitable options visible.',
    test:'Ask hikers to pick a route for a two-hour window and explain their choice. Check whether they account for the return trip and elevation.'
  }
];

const hiringReasons = `<h2>I design for the second visit.</h2><p>On Crumb, I explored how to bring back a favorite order even when the menu changes. I look for opportunities to save people time on everyday tasks.</p>
      <h2>I make trade-offs visible.</h2><p>For Trailhead, I paired a map with route cards so hikers could compare nearby options by time and effort.</p>
      <h2>I test for understanding.</h2><p>For Orbit, the question is simple. Can someone explain why their balance changed? I turn questions like that into tasks a team can test together.</p>`;

// Sample milestones. Add one entry per achievement, newest first.
const achievements = [
  {year:2025, title:'Orbit dashboard', category:'Design systems', story:'Built reusable charts that show how deposits and market changes affect a portfolio.', project:'orbit'},
  {year:2023, title:'One-tap favorites', category:'Product design', story:'Designed a faster way for returning Crumb customers to repeat a meal and review substitutions.', project:'crumb'},
  {year:2021, title:'First trail finder', category:'Interaction design', story:'Paired a live map with route cards to help hikers find a trip that fits their day.', project:'trail'}
];

// The Start presentation uses the same profile and sample projects as the desktop.
const introSlides = [
  {topic:'Hello, world!', heading:"I’m "+profile.name+".", image:'about.png',
    text:`I’m a ${profile.role.toLowerCase()} based in ${profile.location}. ${profile.intro}`, link:'about'},
  {topic:'What I do', heading:'Where did you get stuck?', image:'orbit.svg',
    text:profile.about, link:'work'},
  {topic:'What I’ve been building', heading:'Three everyday decisions.', image:'crumb.svg',
    text:'How long will this hike take? Can I get my usual order? Why did my balance change? Those questions shaped my work at Trailhead, Crumb and Orbit.', link:'timeline'},
  {topic:'What I love', heading:'Pixels, trails and old tech.', image:'computer.png',
    text:profile.interests+' This desktop brings two of those interests together.',link:'fame'},
  {topic:'My approach', heading:'Make the next step clear.', image:'trail.svg',
    text:'I like working alongside engineers, putting rough ideas in front of people and refining the details until the next step feels obvious.',link:'hire'}
];
