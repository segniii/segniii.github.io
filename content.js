/*
  THIS IS THE FILE TO EDIT.

  Everything you add to the site goes here. Fill in the text between the
  quotes and save. Anything left blank stays off the site: a poster or
  map needs a title, a repo needs a link, an award needs a prize. To add another
  item, copy a whole { ... }, block. To remove one, delete its block.

  KEEP PRIVATE WORK OUT. This repository is public, so anyone can open every
  file in it, including the data inside an interactive map. Only add finished
  images, PDFs and maps that you are happy for anyone to download.
*/
window.SITE = {

  about: {
    lead: 'I study how cities work, and who they work for.',
    text: [
      'I am a data analytics and urban studies student at Rhodes College in Memphis. I use GIS and statistics to study walkability, pedestrian safety and housing.',
      'I am drawn to walkable streets, pedestrian-focused planning and cities built at a human scale.',
    ],
  },

  /* What you do, each with a few words on how. */
  skills: [
    { name: 'GIS and mapping', how: ['ArcGIS', 'Spatial analysis', 'Interactive maps'] },
    { name: 'Statistics', how: ['Regression modeling', 'R', 'Python', 'Stata'] },
    { name: 'Data visualization', how: ['Research posters', 'Best Data Visualization, ASA DataFest'] },
    { name: 'Urban research', how: ['Surveying', 'Walkability', 'Pedestrian safety', 'Housing'] },
  ],

  /* Every project is its own card. To add its GitHub repo:
     repo: 'https://github.com/segniii/my-project'   (leave it blank for no repo) */

  /* Put the picture (and a PDF, if you like) in the posters folder.
     image: 'posters/my-poster.jpg'   pdf: 'posters/my-poster.pdf'
     No picture yet? Show the main result as bars instead:
     finding: { text: 'What you found', bars: [['Label', 10], ['Label', 48]] }   (percentages) */
  posters: [
    { title: 'GIS Modeling of Pedestrian Safety Score: Pedestrian Crashes Prediction Using Negative Binomial Regression', about: 'Which Memphis streets are most dangerous to walk along? The riskiest tenth of street miles held 48% of the pedestrian crashes used to test the model. First place, Memphis Area Geographic Information Council (MAGIC) conference, November 2026. Faculty advisor: Dr. Shaolu Yu.',
      image: 'posters/pedestrian-safety-score.webp', pdf: 'posters/pedestrian-safety-score.pdf', repo: '' },
    { title: 'Unequal Steps: Race, Redlining, Income and Walkability', about: 'How redlining, income and race relate to walkability in Memphis. Made with Gisela Attah Hayford. Presented at the Mid-South GIS Conference. Faculty advisor: Dr. Shaolu Yu.',
      image: 'posters/unequal-steps.webp', pdf: 'posters/unequal-steps.pdf', repo: '' },
    { title: '', about: '', image: '', pdf: '', repo: '' },
  ],

  /* map: a link that starts with https:// (ArcGIS Online, Felt, and so on),
          or a web page you exported into the maps folder: 'maps/my-map.html'
     image: optional screenshot, shown while the map loads */
  maps: [
    { title: 'Pedestrian Safety Score', about: 'Search an address or click a street in Memphis to see its predicted safety score, from 0 (most dangerous) to 10 (safest), and its recorded pedestrian crashes. These are research estimates, not official ratings.',
      map: 'https://euphonious-moxie-63e26d.netlify.app', image: 'maps/pedestrian-safety-score.webp', repo: '' },
    { title: 'Modular Home Lot Fit by Neighborhood', about: 'Which modular homes fit on 1,008 lots in Memphis? Each lot is colored by the widest home that fits. Click a lot or a neighborhood for details.',
      map: 'https://legendary-taffy-56cc7f.netlify.app', image: 'maps/modular-home-lot-fit.webp', repo: '' },
  ],

  /* link: the full address, such as 'https://github.com/segniii/my-project'
     app: optional, the address where people can use it */
  repos: [
    { name: 'Buna Code', about: 'A free, open-source app for learning to code, made for Ethiopian learners. Short lessons in Python, R, SQL and more run in the browser, in English and Amharic.', link: 'https://github.com/segniii/buna-code', app: 'https://ebascanvas.com/buna-code/' },
    { name: '', about: '', link: '' },
  ],

  /* prize: what you won, title: who gave it or where, about: what it was for */
  awards: [
    { prize: 'First place', title: 'MAGIC Conference, November 2026', about: 'Memphis Area Geographic Information Council, for the research poster “GIS Modeling of Pedestrian Safety Score.”' },
    { prize: 'Best Data Visualization', title: 'ASA DataFest', about: 'A nationwide undergraduate data analytics competition, for analyzing a complex real-world dataset and presenting the findings visually.' },
  ],

  /* Your resume, as a PDF in the resume folder. Anyone can open it, so check
     that you are happy with the phone number and emails on it. */
  resume: 'resume/segni-eba-deressa-resume.pdf',

  /* Your LinkedIn address, shown in the contact section:
     'https://www.linkedin.com/in/your-name' */
  linkedin: 'https://www.linkedin.com/in/segni-eba-deressa-a0927124b',

  /* Change false to true to show the Art button and the gallery. */
  artOpen: false,

  art: [
    { title: 'Art 1', image: 'images/art1.jpg' },
    { title: 'Art 2', image: 'images/art2.jpg' },
    { title: 'Art 3', image: 'images/art3.jpg' },
    { title: 'Art 4', image: 'images/art4.jpg' },
    { title: 'Art 5', image: 'images/art5.jpg' },
  ],

  /* The words in the front page network, and which ones are joined. */
  graph: {
    words: ['Cities', 'Data', 'GIS', 'Statistics', 'Real-world issues', 'Maps',
            'People', 'Streets', 'Satellite imagery', 'Buildings', 'Patterns', 'Land'],
    links: [
      ['Cities', 'Data'], ['Cities', 'GIS'], ['Cities', 'People'], ['Cities', 'Streets'],
      ['Cities', 'Buildings'], ['Cities', 'Real-world issues'], ['Data', 'Statistics'],
      ['Data', 'Real-world issues'], ['Data', 'Patterns'], ['Statistics', 'Patterns'],
      ['GIS', 'Maps'], ['GIS', 'Satellite imagery'], ['GIS', 'Land'], ['Maps', 'Streets'],
      ['Satellite imagery', 'Land'], ['Satellite imagery', 'Buildings'],
      ['People', 'Real-world issues'], ['People', 'Statistics'],
    ],
  },
};
