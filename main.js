const { Command } = require('commander');
const fs = require('fs');

const program = new Command();

program
  .requiredOption('-i, --input <path>', 'input file path')
  .option('-o, --output <path>', 'output file path')
  .option('-d, --display', 'display result')
  .option('-f, --furnished', 'show only furnished houses')
  .option('-p, --price <value>', 'filter by max price', parseFloat);

program.parse();
const options = program.opts();

if (!options.input) {
  console.error('Please, specify input file');
  process.exit(1);
}

if (!fs.existsSync(options.input)) {
  console.error('Cannot find input file');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(options.input, 'utf8'));

let filtered = data;

if (options.furnished) {
  filtered = filtered.filter(house => house.furnishingstatus === 'furnished');
}

if (options.price) {
  filtered = filtered.filter(house => house.price < options.price);
}

let result = filtered.map(house => {
  let line = house.price + ' ' + house.area;
  return line;
}).join('\n');

if (options.display) {
  console.log(result);
}

if (options.output) {
  fs.writeFileSync(options.output, result);
}