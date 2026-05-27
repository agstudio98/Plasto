const fs = require('fs');
const path = require('path');

const esPath = path.join(__dirname, 'frontend/src/assets/i18n/es.json');
const enPath = path.join(__dirname, 'frontend/src/assets/i18n/en.json');

const updateData = require('./update_data.json');

const updateFile = (filePath, lang) => {
  const content = fs.readFileSync(filePath, 'utf-8');
  const data = JSON.parse(content);
  
  if (!data.COURSES_DATA) data.COURSES_DATA = {};
  
  for (const courseKey in updateData) {
    if (updateData.hasOwnProperty(courseKey)) {
      if (!data.COURSES_DATA[courseKey]) {
        console.warn(`Course ${courseKey} not found in ${lang}.json. Skipping.`);
        continue;
      }
      
      const courseUpdate = updateData[courseKey][lang];
      for (const modKey in courseUpdate) {
        if (courseUpdate.hasOwnProperty(modKey)) {
          data.COURSES_DATA[courseKey][modKey] = courseUpdate[modKey];
        }
      }
    }
  }
  
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  console.log(`Updated ${lang}.json`);
};

updateFile(esPath, 'es');
updateFile(enPath, 'en');
