const path = require('path');

const dataPath = path.join(__dirname, '../data');

module.exports = {
  // File paths
  usersPath: './data/users.json',
  trafficPath: './data/traffic.json',
  fondsPath: './data/fonds.json',
  vlsPath: './data/vls.json',

  // Folder paths
  dataPath,
  notesFolder: path.join(dataPath, 'Notes_information_fonds'),
  inventaireFolder: path.join(dataPath, 'Inventaire_fonds'),
  bulletinFolder: path.join(dataPath, 'Bulletin_souscription_fonds'),

  // Upload settings
  uploadTypes: {
    INVENTAIRE: 'inventaire',
    BULLETIN: 'bulletin_souscription',
    NOTE: 'note_information',
  },

  uploadTypesFolders: {
    inventaire: 'Inventaire_fonds',
    bulletin_souscription: 'Bulletin_souscription_fonds',
    note_information: 'Notes_information_fonds',
  },
};
