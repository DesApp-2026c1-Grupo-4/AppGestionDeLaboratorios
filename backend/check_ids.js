const fs = require('fs');
const content = fs.readFileSync('seed.ts', 'utf8');

// Find all INSERT INTO commands
const insertMatches = content.match(/INSERT INTO \w+ \(id,/g) || [];

// Count by table
tableCounts = {};
insertMatches.forEach(match => {
  const table = match.split(' ')[2];
  tableCounts[table] = (tableCounts[table] || 0) + 1;
});

console.log('Count by table:');
Object.keys(tableCounts).sort().forEach(table => {
  console.log(`${table}: ${tableCounts[table]}`);
});

// Check specific tables
console.log('\nPedidos: ' + (content.match(/INSERT INTO pedido \(id,/g) || []).length);
console.log('PedidoRecursos: ' + (content.match(/INSERT INTO pedido_recurso \(id,/g) || []).length);
console.log('HistorialPedidos: ' + (content.match(/INSERT INTO historial_pedido \(id,/g) || []).length);
console.log('Tareas: ' + (content.match(/INSERT INTO tarea \(id,/g) || []).length);
console.log('MovimientosStock: ' + (content.match(/INSERT INTO movimiento_stock \(id,/g) || []).length);
console.log('Equipo: ' + (content.match(/INSERT INTO equipo \(id,/g) || []).length);
console.log('ActividadRecurso: ' + (content.match(/INSERT INTO actividad_recurso/g) || []).length);