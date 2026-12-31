/*
  THIS IS THE FILE TO EDIT.

  Everything you add to the site goes here. Fill in the text between the
  quotes, save, and the placeholder turns into the real thing. To add another
  item, copy a whole { ... }, block. To remove one, delete its block.

  KEEP PRIVATE WORK OUT. This repository is public, so anyone can open every
  file in it, including the data inside an interactive map. Only add finished
  images, PDFs and maps that you are happy for anyone to download.
*/
window.SITE = {

  about: {
    lead: 'I study how cities work, and who they work for.',
    text: ['I use maps, data and statistics to understand real-world issues and help fix them.'],
  },

  /* What you do, each with a few words on how. */
  skills: [
    { name: 'GIS and mapping', how: ['Spatial analysis', 'Interactive maps', 'Satellite imagery'] },
    { name: 'Statistics', how: ['Regression', 'Testing', 'Estimation'] },
    { name: 'Data visualization', how: ['Posters', 'Charts', 'Maps'] },
    { name: 'Urban research', how: ['Streets', 'Land', 'People'] },
  ],

  /* Every project is its own card, and each card has a place for its GitHub repo.
     repo: 'https://github.com/segniii/my-project'   or  repo: false  to show no repo,
     for a project whose code should stay private. */

  /* Put the picture (and a PDF, if you like) in the posters folder.
     image: 'posters/my-poster.jpg'   pdf: 'posters/my-poster.pdf'
     No picture yet? Show the main result as bars instead:
     finding: { text: 'What you found', bars: [['Label', 10], ['Label', 48]] }   (percentages) */
  posters: [
    { title: '', about: '', image: '', pdf: '', repo: '' },
    { title: '', about: '', image: '', pdf: '', repo: '' },
    { title: '', about: '', image: '', pdf: '', repo: '' },
  ],

  /* map: a link that starts with https:// (ArcGIS Online, Felt, and so on),
          or a web page you exported into the maps folder: 'maps/my-map.html'
     image: optional screenshot, shown while the map loads */
  maps: [
    { title: '', about: '', map: '', image: '', repo: '' },
    { title: '', about: '', map: '', image: '', repo: '' },
  ],

  /* link: the full address, such as 'https://github.com/segniii/my-project'
     app: optional, the address where people can use it */
  repos: [
    { name: 'Buna Code', about: 'A free, open-source app for learning to code, made for Ethiopian learners. Short lessons in Python, R, SQL and more run in the browser, in English and Amharic.', link: 'https://github.com/segniii/buna-code', app: 'https://ebascanvas.com/buna-code/' },
    { name: '', about: '', link: '' },
  ],

  /* prize: what you won, title: who gave it or where, about: what it was for */
  awards: [
    { prize: '', title: '', about: '' },
    { prize: '', title: '', about: '' },
  ],

  /* Your resume, as a PDF in the resume folder. Anyone can open it, so check
     that you are happy with the phone number and emails on it. */
  resume: '',

  /* Your LinkedIn address, shown in the contact section:
     'https://www.linkedin.com/in/your-name' */
  linkedin: '',

  /* Change false to true to switch on the Art button and the gallery. */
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
