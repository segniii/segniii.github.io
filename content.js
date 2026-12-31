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

  /* Put the picture (and a PDF, if you like) in the posters folder.
     image: 'posters/my-poster.jpg'   pdf: 'posters/my-poster.pdf' */
  posters: [
    { title: '', about: '', image: '', pdf: '' },
    { title: '', about: '', image: '', pdf: '' },
    { title: '', about: '', image: '', pdf: '' },
  ],

  /* map: a link that starts with https:// (ArcGIS Online, Felt, and so on),
          or a web page you exported into the maps folder: 'maps/my-map.html'
     image: optional screenshot, shown until someone opens the map */
  maps: [
    { title: '', about: '', map: '', image: '' },
    { title: '', about: '', map: '', image: '' },
  ],

  /* link: the full address, such as 'https://github.com/segniii/my-project' */
  repos: [
    { name: '', about: '', link: '' },
    { name: '', about: '', link: '' },
    { name: '', about: '', link: '' },
  ],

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
