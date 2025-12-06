let O;           
let r = 90;      // уменьшенный радиус мобильной области
let d2 = 100;    
let offset = 0.25; 
let t = 0;       

function setup() {
  createCanvas(windowWidth, windowHeight);
  colorMode(HSB, 360, 100, 100, 100); 
  O = createVector(width / 2, height / 2);
}

function draw() {
  background(0); // экран полностью черный

  // Курсор C
  let C = createVector(mouseX, mouseY);

  // Направление от O к C
  let u = p5.Vector.sub(C, O);
  let L = u.mag();
  if (L < 1e-6) u.set(1, 0); else u.div(L);

  // Остриё A — на окружности
  let A = p5.Vector.add(O, p5.Vector.mult(u, r));

  // Середина AO
  let M = p5.Vector.add(O, p5.Vector.mult(p5.Vector.sub(A, O), 0.5));

  // "Живой фокус" X — дыхание
  let breathing = 0.02 * sin(t * 0.05);
  let X = p5.Vector.add(O, p5.Vector.mult(p5.Vector.sub(M, O), offset + breathing));

  // Перпендикуляр к AO
  let v = createVector(-u.y, u.x);

  // Ширина талии BD зависит от расстояния AC
  let distAC = p5.Vector.dist(A, C);
  let maxBD = r; 
  let minBD = 20; 
  let factor = constrain(1 - distAC / (2 * r), 0, 1); 
  d2 = minBD + (maxBD - minBD) * factor;

  // дыхание талии
  d2 += 5 * sin(t * 0.03);

  // Вершины B и D
  let B = p5.Vector.add(X, p5.Vector.mult(v, d2));
  let D = p5.Vector.sub(X, p5.Vector.mult(v, d2));

  // Вершины изоромба: A, B, O, D
  let V = [A, B, O, D];

  // --- цвет заливки и контура зависит от ширины талии ---
  let hue = map(d2, minBD, maxBD, 200, 20); // от холодного синего к теплому красному
  let fillColor = color(hue, 80, 90, 80);

  // Биение сердца — масштаб фигуры
  let heartBeat = 1 + 0.05 * sin(t * 0.08);

  // Свечение (аура)
  noFill();
  for (let i = 8; i > 0; i--) {
    stroke(hue, 80, 90, 5 + i * 2);
    strokeWeight(i * 3);
    beginShape();
    for (let p of V) {
      let jitterX = (p.x - O.x) * heartBeat + O.x + sin(t * 0.1 + p.y * 0.01) * i * 0.3;
      let jitterY = (p.y - O.y) * heartBeat + O.y + cos(t * 0.1 + p.x * 0.01) * i * 0.3;
      vertex(jitterX, jitterY);
    }
    endShape(CLOSE);
  }

  // Основная фигура с дрожанием и биением
  fill(fillColor);
  stroke(fillColor);
  strokeWeight(2);
  beginShape();
  for (let p of V) {
    let jitterX = (p.x - O.x) * heartBeat + O.x + sin(t * 0.15 + p.y * 0.02) * 2;
    let jitterY = (p.y - O.y) * heartBeat + O.y + cos(t * 0.15 + p.x * 0.02) * 2;
    vertex(jitterX, jitterY);
  }
  endShape(CLOSE);

  // Хроматические аберрации
  let shift = 2 * sin(t * 0.02);
  stroke(200, 80, 90, 60); 
  strokeWeight(1.5);
  beginShape();
  for (let p of V) vertex((p.x - O.x) * heartBeat + O.x + shift, (p.y - O.y) * heartBeat + O.y + sin(t*0.05)*2);
  endShape(CLOSE);

  stroke(20, 80, 90, 60); 
  strokeWeight(1.5);
  beginShape();
  for (let p of V) vertex((p.x - O.x) * heartBeat + O.x - shift, (p.y - O.y) * heartBeat + O.y - cos(t*0.05)*2);
  endShape(CLOSE);

  // Мембраны — полупрозрачные слои с дрожанием, пульсацией прозрачности и радужными оттенками
  for (let i = 1; i <= 3; i++) {
    let scale = heartBeat * (1 + 0.02 * sin(t * 0.05 + i));
    let alphaPulse = 20 + 15 * sin(t * 0.03 + i); 
    let hueShift = hue + i * 30; 
    if (hueShift > 360) hueShift -= 360;
    fill(hueShift, 70, 90, alphaPulse);
    noStroke();
    beginShape();
    for (let p of V) {
      let jitterX = (p.x - O.x) * scale + O.x + sin(t*0.1+i)*2;
      let jitterY = (p.y - O.y) * scale + O.y + cos(t*0.1+i)*2;
      vertex(jitterX, jitterY);
    }
    endShape(CLOSE);
  }

  // Дыхательные волны — расходящиеся круги вокруг хвоста
  noFill();
  for (let i = 0; i < 5; i++) {
    let waveRadius = r + i * 40 + sin(t*0.02 + i) * 10;
    let alphaWave = 20 + 10 * sin(t*0.03 + i);
    stroke(hue + i*15, 70, 90, alphaWave);
    strokeWeight(2);
    ellipse(O.x, O.y, waveRadius*2, waveRadius*2);
  }

  // Пульсирующее ядро в центре хвоста O
  let corePulse = 10 + 5 * sin(t * 0.1); 
  let coreColor = color(hue, 90, 100, 80);
  noStroke();
  fill(coreColor);
  ellipse(O.x, O.y, corePulse*2, corePulse*2);

  // Плазменные всполохи — случайные искры вокруг фигуры
  for (let i = 0; i < 6; i++) {
    let angle = random(TWO_PI);
    let radius = r + random(50, 150);
    let x = O.x + cos(angle) * radius + sin(t*0.05+i)*5;
    let y = O.y + sin(angle) * radius + cos(t*0.05+i)*5;
    let sparkSize = random(3, 8) + sin(t*0.1+i)*2;
    let sparkHue = hue + random(-40, 40);
    if (sparkHue < 0) sparkHue += 360;
    if (sparkHue > 360) sparkHue -= 360;
    noStroke();
    fill(sparkHue, 90, 100, random(40, 80));
    ellipse(x, y, sparkSize, sparkSize);
  }

  // обновляем время
  t += 1;
}

function mousePressed() {
  offset = random(0.1, 0.5);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  O = createVector(width / 2, height / 2);
}
