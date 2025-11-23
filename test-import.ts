/**
 * Tests para roadmap-import-utils
 * Ejecutar en consola de navegador o con ts-node
 */

import { parseTimestampText, validateTimestampText, sectionsToMilestones } from './src/lib/roadmap-import-utils';

const testText = `🔶 Continuación de curso
02:16:14 Bucle for
02:27:26 while
02:32:39 do while

🔷 PRÁCTICA 2
02:55:21 PRACTICA 2: Juego del ahorcado
03:16:41 Configuración de GIT`;

console.log('🧪 Testing parseTimestampText...\n');

const sections = parseTimestampText(testText);
console.log('Sections parsed:', sections.length);
sections.forEach((section, i) => {
  console.log(`\n${i + 1}. [${section.type}] ${section.title}`);
  console.log(`   Timestamp: ${section.timestamp}${section.endTimestamp ? ` → ${section.endTimestamp}` : ''}`);
  console.log(`   Icon: ${section.icon || 'none'}`);
});

console.log('\n\n🧪 Testing validateTimestampText...\n');

const validation = validateTimestampText(testText);
console.log('Validation:', validation);

console.log('\n\n🧪 Testing sectionsToMilestones...\n');

const videoUrl = 'https://www.youtube.com/watch?v=test123';
const milestones = sectionsToMilestones(sections, videoUrl);

console.log('Milestones created:', milestones.length);
milestones.forEach((milestone, i) => {
  console.log(`\n${i + 1}. ${milestone.title}`);
  console.log(`   Order: ${milestone.order}`);
  console.log(`   Resources: ${milestone.resources.length}`);
  if (milestone.resources[0]) {
    const resource = milestone.resources[0];
    console.log(`   - ${resource.title}`);
    console.log(`     Type: ${resource.type}`);
    console.log(`     Timestamp: ${resource.videoTimestamp} → ${resource.videoEndTimestamp}`);
    console.log(`     Is Segment: ${resource.isVideoSegment}`);
  }
});

console.log('\n\n✅ All tests completed!');
