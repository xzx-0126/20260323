let grasses = []; // 儲存多根水草的資料
let bubbles = []; // 儲存水泡的資料
const palette = ['#3c1642', '#086375', '#1dd3b0', '#affc41', '#b2ff9e'];

function setup() {
  let cnv = createCanvas(windowWidth, windowHeight); // 設定為全螢幕
  cnv.style('pointer-events', 'none'); // 關鍵：讓滑鼠點擊穿透畫布，才能操作後方的 iframe
  cnv.style('position', 'fixed');
  cnv.style('top', '0');
  cnv.style('left', '0');
  cnv.style('z-index', '1'); // 確保畫布在最前方

  // 產生 iframe 並填滿視窗
  let iframe = createElement('iframe');
  iframe.attribute('src', 'https://www.et.tku.edu.tw');
  iframe.style('width', '100vw');
  iframe.style('height', '100vh');
  iframe.style('border', 'none');
  iframe.style('position', 'fixed');
  iframe.style('top', '0');
  iframe.style('left', '0');
  iframe.style('z-index', '-1'); // 確保 iframe 在畫布後方

  // 初始化 50 根水草
  for (let i = 0; i < 50; i++) {
    grasses.push({
      // 利用 map 讓 x 座標在視窗寬度內均衡分佈，並加入一點隨機抖動
      xBase: map(i, 0, 49, 0, width) + random(-10, 10),
      height: random(height * 0.2, height * (2/3)), // 屬性：高度
      color: color(random(palette)), // 將字串轉換為 p5 Color 物件
      noiseOffset: random(1000), // 初始雜訊偏移
      thickness: random(30, 60), // 線條寬度在 30 到 60 之間
      frequency: random(0.002, 0.01) // 屬性：搖晃的頻率
    });
    // 設定隨機透明度 (100-200)，增加水草重疊時的視覺豐富度與通透感
    grasses[i].color.setAlpha(random(100, 200));
  }
}

function draw() {
  clear(); // 清除畫布，這是實現透明背景的必要步驟
  // 設定背景顏色為 #caf0f8，並加入 0.2 的透明度 (255 * 0.2 ≈ 51)
  background(202, 240, 248, 51); 

  blendMode(BLEND); // 確保使用透明混合模式
  noFill();
  strokeCap(ROUND);

  for (let g of grasses) {
    stroke(g.color);
    strokeWeight(g.thickness);
    
    beginShape();
    let segments = 20; // 每一根水草切分的段數
    for (let i = 0; i <= segments; i++) {
      // 計算每個節點的高度，從底部往上
      let y = height - (i * g.height) / segments;
      
      // 利用獨立的 noiseOffset 產生擺動，隨高度增加擺動範圍
      let swayLimit = map(i, 0, segments, 0, 200); 
      let xOffset = map(noise(g.noiseOffset + i * 0.1), 0, 1, -swayLimit, swayLimit);
      
      // 使用 curveVertex 產生平滑的曲線
      curveVertex(g.xBase + xOffset, y);
      // 在起點與終點重複一次頂點，以確保曲線完整呈現
      if (i === 0 || i === segments) {
        curveVertex(g.xBase + xOffset, y);
      }
    }
    endShape();

    // 每一根水草根據自己的速度更新雜訊偏移，達到不同的搖晃節奏與方向
    g.noiseOffset += g.frequency;
  }

  // --- 水泡系統 ---
  // 隨機產生新的水泡
  if (frameCount % 10 === 0) {
    bubbles.push({
      x: random(width),
      y: height + 20,
      size: random(10, 25),
      speed: random(1, 3),
      popY: random(height * 0.1, height * 0.7), // 到達此高度後破掉
      popped: false,
      popTimer: 0
    });
  }

  for (let i = bubbles.length - 1; i >= 0; i--) {
    let b = bubbles[i];
    if (!b.popped) {
      b.y -= b.speed;
      b.x += sin(frameCount * 0.05 + b.size) * 0.5; // 微弱的左右擺動
      if (b.y < b.popY) b.popped = true;

      // 繪製水泡主體 (白色，0.5透明度)
      noStroke();
      fill(255, 127);
      circle(b.x, b.y, b.size);
      
      // 繪製水泡上方的高光 (白色圓圈，0.7透明度)
      fill(255, 178);
      circle(b.x - b.size * 0.2, b.y - b.size * 0.2, b.size * 0.3);
    } else {
      // 繪製破掉的效果：向外擴散的小線條
      stroke(255, map(b.popTimer, 0, 10, 200, 0));
      strokeWeight(1.5);
      for (let a = 0; a < TWO_PI; a += PI / 4) {
        let r1 = b.size * 0.5 + b.popTimer * 2;
        let r2 = b.size * 0.6 + b.popTimer * 4;
        line(b.x + cos(a) * r1, b.y + sin(a) * r1, b.x + cos(a) * r2, b.y + sin(a) * r2);
      }
      b.popTimer++;
      if (b.popTimer > 10) bubbles.splice(i, 1); // 動畫結束後移除
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
