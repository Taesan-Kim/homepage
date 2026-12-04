// Boid 클래스 정의
class Boid {
  constructor(x, y) {
    this.position = createVector(x, y);
    this.velocity = p5.Vector.random2D();
    this.acceleration = createVector();
    this.maxForce = 0.05;
    this.maxSpeed = 2;
  }

  applyForce(force) {
    this.acceleration.add(force);
  }

  flock(boids) {
    let sep = this.separate(boids); // 분리
    let ali = this.align(boids);    // 정렬
    let coh = this.cohesion(boids); // 응집

    // 가중치 적용
    sep.mult(1.5);
    ali.mult(1.0);
    coh.mult(1.0);

    // 가속도에 힘 적용
    this.applyForce(sep);
    this.applyForce(ali);
    this.applyForce(coh);
  }

  update() {
    this.velocity.add(this.acceleration);
    this.velocity.limit(this.maxSpeed);
    this.position.add(this.velocity);
    this.acceleration.mult(0);
  }

  edges() {
    if (this.position.x > width) this.position.x = 0;
    if (this.position.x < 0) this.position.x = width;
    if (this.position.y > height) this.position.y = 0;
    if (this.position.y < 0) this.position.y = height;
  }

  show() {
    let theta = this.velocity.heading() + PI / 2;
    fill(200, 100);
    stroke(255);
    push();
    translate(this.position.x, this.position.y);
    rotate(theta);
    beginShape();
    vertex(0, -5);
    vertex(-2, 5);
    vertex(2, 5);
    endShape(CLOSE);
    pop();
  }

  separate(boids) {
    let desiredSeparation = 25;
    let steer = createVector();
    let count = 0;

    for (let other of boids) {
      let d = dist(this.position.x, this.position.y, other.position.x, other.position.y);
      if (d > 0 && d < desiredSeparation) {
        let diff = p5.Vector.sub(this.position, other.position);
        diff.normalize();
        diff.div(d);
        steer.add(diff);
        count++;
      }
    }

    if (count > 0) steer.div(count);
    if (steer.mag() > 0) {
      steer.setMag(this.maxSpeed);
      steer.sub(this.velocity);
      steer.limit(this.maxForce);
    }

    return steer;
  }

  align(boids) {
    let neighborDist = 50;
    let sum = createVector();
    let count = 0;

    for (let other of boids) {
      let d = dist(this.position.x, this.position.y, other.position.x, other.position.y);
      if (d > 0 && d < neighborDist) {
        sum.add(other.velocity);
        count++;
      }
    }

    if (count > 0) {
      sum.div(count);
      sum.setMag(this.maxSpeed);
      let steer = p5.Vector.sub(sum, this.velocity);
      steer.limit(this.maxForce);
      return steer;
    }

    return createVector();
  }

  cohesion(boids) {
    let neighborDist = 50;
    let sum = createVector();
    let count = 0;

    for (let other of boids) {
      let d = dist(this.position.x, this.position.y, other.position.x, other.position.y);
      if (d > 0 && d < neighborDist) {
        sum.add(other.position);
        count++;
      }
    }

    if (count > 0) {
      sum.div(count);
      return this.seek(sum);
    }

    return createVector();
  }

  seek(target) {
    let desired = p5.Vector.sub(target, this.position);
    desired.setMag(this.maxSpeed);
    let steer = p5.Vector.sub(desired, this.velocity);
    steer.limit(this.maxForce);
    return steer;
  }
}

// 전역 변수
let boids = [];

function setup() {
  // 1. HTML에서 우리가 만든 빈 공간(flock-container)을 찾습니다.
  let container = document.getElementById('flock-container');
  
  // 2. 전체 화면이 아닌, 해당 공간의 가로 세로 길이에 맞춰 캔버스를 생성합니다.
  let canvas = createCanvas(container.offsetWidth, container.offsetHeight);
  
  // 3. 생성된 캔버스를 flock-container 안으로 집어넣습니다.
  canvas.parent('flock-container');
  
  for (let i = 0; i < 100; i++) {
    boids.push(new Boid(random(width), random(height)));
  }
}

function draw() {
  background(30);
  for (let b of boids) {
    b.flock(boids);
    b.update();
    b.edges();
    b.show();
  }
}

// 브라우저 창 크기가 변할 때 시뮬레이션 영역 크기도 동적으로 맞춰주는 함수
function windowResized() {
  let container = document.getElementById('flock-container');
  if (container) {
    resizeCanvas(container.offsetWidth, container.offsetHeight);
  }
}
