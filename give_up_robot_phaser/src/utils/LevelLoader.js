// Level loader for parsing binary XML level data

export default class LevelLoader {
  static parseLevel(scene, levelNum, mode = 0) {
    const prefix = mode === 0 ? 'level' : 'hard';
    const key = `${prefix}_${levelNum}`;

    // Get binary data
    const binaryData = scene.cache.binary.get(key);
    if (!binaryData) {
      console.error(`Level ${key} not found`);
      return null;
    }

    // Convert binary to string (UTF-8)
    const decoder = new TextDecoder('utf-8');
    const xmlString = decoder.decode(binaryData);

    // Parse XML
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, 'text/xml');

    const levelData = {
      width: parseInt(xmlDoc.querySelector('width').textContent),
      height: parseInt(xmlDoc.querySelector('height').textContent),
      solids: [],
      objects: []
    };

    // Parse solid blocks
    const solids = xmlDoc.querySelectorAll('solids rect');
    solids.forEach(rect => {
      levelData.solids.push({
        x: parseInt(rect.getAttribute('x')),
        y: parseInt(rect.getAttribute('y')),
        w: parseInt(rect.getAttribute('w')),
        h: parseInt(rect.getAttribute('h'))
      });
    });

    // Parse objects
    const objects = xmlDoc.querySelectorAll('objects > *');
    objects.forEach(obj => {
      const objData = {
        type: obj.nodeName,
        x: parseInt(obj.getAttribute('x')),
        y: parseInt(obj.getAttribute('y'))
      };

      // Parse additional attributes based on type
      switch (obj.nodeName) {
        case 'electricBlock':
          objData.width = parseInt(obj.getAttribute('width'));
          objData.height = parseInt(obj.getAttribute('height'));
          break;
        case 'saw':
          objData.flip = obj.getAttribute('flip') === 'true';
          break;
        case 'fallingPlat':
          objData.width = parseInt(obj.getAttribute('width'));
          objData.height = parseInt(obj.getAttribute('height'));
          break;
        case 'movingPlat':
          objData.width = parseInt(obj.getAttribute('width'));
          objData.height = parseInt(obj.getAttribute('height'));
          objData.speed = parseFloat(obj.getAttribute('speed'));
          objData.dontMove = obj.getAttribute('dontMove') === 'true';
          objData.stopAtEnd = obj.getAttribute('stopAtEnd') === 'true';
          const node = obj.querySelector('node');
          if (node) {
            objData.nodeX = parseInt(node.getAttribute('x'));
            objData.nodeY = parseInt(node.getAttribute('y'));
          }
          break;
      }

      levelData.objects.push(objData);
    });

    return levelData;
  }
}
