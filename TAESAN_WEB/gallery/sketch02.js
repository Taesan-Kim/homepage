// Boid 클래스 정의
class Boid {
  constructor(x, y) {
    this.position = createVector(x, y);
    this.velocity = p5.Vector.random2D();
    this.acceleration = createVector();
    
    // 크기 변화는 없애고(고정), 속도의 다양성은 유지
    this.size = random(1.5,3); // 크기를 5로 고정
    this.maxForce = random(0.04, 0.08); // 조향력도 조금씩 다르게
    this.maxSpeed = random(3.5, 5.5); // 최대 속도를 다양하게 설정
  }

  applyForce(force) {
    this.acceleration.add(force);
  }

  flock(boids) {
    let sep = this.separate(boids); // 분리
    let ali = this.align(boids);    // 정렬
    let coh = this.cohesion(boids); // 응집

    // 화면 우측(가로 길이의 80% 지점)으로 끌어당기는 부드러운 힘 추가
    let rightTarget = createVector(width * 0.8, this.position.y);
    let attractRight = this.seek(rightTarget);

    // 가중치 적용
    sep.mult(1.5);
    ali.mult(1.0);
    coh.mult(1.0);
    attractRight.mult(0.15); // 너무 부자연스럽지 않게 약한 인력 가중치 적용

    // 가속도에 힘 적용
    this.applyForce(sep);
    this.applyForce(ali);
    this.applyForce(coh);
    this.applyForce(attractRight); // 우측 인력 적용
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
    // 배경이 밝으므로 어두운 색상으로 변경
    fill(50, 150); 
    stroke(30); 
    strokeWeight(1);
    
    push();
    translate(this.position.x, this.position.y);
    rotate(theta);
    beginShape();
    // this.size 속성을 사용하여 삼각형 크기를 동적으로 그림
    vertex(0, -this.size * 2);
    vertex(-this.size, this.size);
    vertex(this.size, this.size);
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
  // container가 없으면 기본 크기로 생성합니다.
  let canvasWidth = container ? container.offsetWidth : windowWidth;
  let canvasHeight = container ? container.offsetHeight : windowHeight;
  
  let canvas = createCanvas(canvasWidth, canvasHeight);
  
  // 3. 생성된 캔버스를 flock-container 안으로 집어넣습니다.
  if (container) {
    canvas.parent('flock-container');
  } else {
      // preview 환경 등을 위한 대비책
      canvas.position(0, 0);
      canvas.style('z-index', '-1');
  }
  
  // 개체 수를 200개 유지 및 초기 배치 시 우측에 더 많이 생성되도록 유도
  for (let i = 0; i < 150; i++) {
    // 75% 확률로 우측에 생성, 25% 확률로 좌측에 생성
    let startX = random(1) > 0.25 ? random(width * 0.5, width) : random(0, width * 0.5);
    boids.push(new Boid(startX, random(height)));
  }
}

function draw() {
  // 밝은 배경색으로 변경 (예: 245)
  background(245);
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
  } else {
    resizeCanvas(windowWidth, windowHeight);
  }
}