const { Command } = require('commander');
const fs = require('fs');
const program = new Command();

program
  .requiredOption('-i, --input <path>', 'input file path')
  .option('-o, --output <path>', 'output file path')
  .option('-d, --display', 'display result')
  .option('-f, --furnished', 'show only furnished houses')
  .option('-p, --price <value>', 'filter by price', parseFloat);

program.configureOutput({
  outputError: (e) => {
    if ((e.includes("required option") || e.includes("argument missing")) && e.includes("--input")) {
      console.error("Please, specify input file");
    } else if (e.includes("argument missing") && e.includes("--price")) {
      console.error("Please, specify price value");
    } else if (e.includes("argument missing") && e.includes("--output")) {
      console.error("Please, specify output file");
    } else {
      console.error(e);
    }
  }
});

program.parse();

const options = program.opts();

// Перевірка існування файлу
if (!fs.existsSync(options.input)) {
  console.error("Cannot find input file");
  process.exit(1);
}

let data;
try {
  const fileContent = fs.readFileSync(options.input, 'utf8');
  data = fileContent.trim().split('\n').map(line => JSON.parse(line));
} catch (error) {
  console.error("Error reading input file");
  process.exit(1);
}

// Фільтрація за furnished
let filtered = data;
if (options.furnished) {
  filtered = filtered.filter(house => house.furnishingstatus === "furnished");
}

// Фільтрація за price
if (options.price) {
  filtered = filtered.filter(house => parseFloat(house.price) < options.price);
}

// Формування результату
let result = filtered.map(house => {
  let parts = [];
  
  // Якщо вказано параметри -f або -p, показуємо тільки ціну та площу
  if (options.furnished || options.price) {
    parts.push(house.price);
    parts.push(house.area);
  } else {
    // Якщо не вказано жодного параметра, показуємо ВСЕ
    parts.push(house.price);
    parts.push(house.area);
    parts.push(house.bedrooms);
    parts.push(house.bathrooms);
    parts.push(house.stories);
    parts.push(house.mainroad);
    parts.push(house.guestroom);
    parts.push(house.basement);
    parts.push(house.hotwaterheating);
    parts.push(house.airconditioning);
    parts.push(house.parking);
    parts.push(house.prefarea);
    parts.push(house.furnishingstatus);
  }
  
  return parts.join(' ');
}).join('\n');

// Якщо не вказано ні -d ні -o, виводимо в консоль за замовчуванням
if (!options.display && !options.output) {
  console.log(result);
}

// Вивід результату
if (options.display) {
  console.log(result);
}

if (options.output) {
  fs.writeFileSync(options.output, result, 'utf8');
}
