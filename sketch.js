// 棒人間の位置を保存する変数
let stickmanX;
let stickmanY;
let prevStickmanX;
let prevStickmanY;

// タッチ操作用の座標
let targetX;
let targetY;

// 棒人間の状態に関する変数
let isAngry = false;
let lastSungTime = 0;
const angerTimeout = 5000;
let isBowing = false;
let bowStartTime = 0;
const bowDuration = 2000; // お辞儀のアニメーション時間（2秒）


// サウンド関連の変数
let songs = [];
let currentSong = null;
const songDelay = 1500; // 1.5秒
let timeStoppedInSpotlight = 0;


// アニメーション同期用の変数
let singingStartFrame = 0;

// スポットライトの半径
const spotlightRadius = 80;

function preload() {
  const songFiles = ["tdod4.mp3", "tdod3.mp3", "tdod2.mp3", "tdod.1.mp3"];
  for (const file of songFiles) {
    const song = loadSound(file);
    song.setVolume(0.5);
    songs.push(song);
  }
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  stickmanX = width / 2;
  stickmanY = height / 2;
  prevStickmanX = stickmanX;
  prevStickmanY = stickmanY;
  targetX = width / 2;
  targetY = height / 2;
  noCursor();
  lastSungTime = millis();
}

function mousePressed() {
  userStartAudio();
}

// タッチイベントのハンドラ
function touchStarted() {
  userStartAudio();
  return false; // デフォルトの動作を防ぐ
}

function touchMoved() {
  return false; // デフォルトの動作を防ぐ
}

function draw() {
  background(0);

  // タッチまたはマウスの座標を取得
  if (touches.length > 0) {
    targetX = touches[0].x;
    targetY = touches[0].y;
  } else {
    targetX = mouseX;
    targetY = mouseY;
  }

  let moved = dist(stickmanX, stickmanY, prevStickmanX, prevStickmanY);
  const isInSpotlight = dist(stickmanX, stickmanY, targetX, targetY) < spotlightRadius;
  const isStoppedInSpotlight = isInSpotlight && moved <= 0.1;

  // 怒りの状態管理
  if (isStoppedInSpotlight) {
    lastSungTime = millis();
    isAngry = false;
  }
  if (!isAngry && millis() - lastSungTime > angerTimeout) {
    isAngry = true;
  }
  
  // 歌い始めるタイミングの管理
  if (isStoppedInSpotlight) {
    if (timeStoppedInSpotlight === 0) {
      timeStoppedInSpotlight = millis();
    }
  } else {
    timeStoppedInSpotlight = 0;
    isBowing = false;
  }
  
  if (currentSong && !currentSong.isPlaying() && !isBowing) {
    currentSong = null;
    isBowing = true;
    bowStartTime = millis();
  }

  if (isBowing && millis() - bowStartTime > bowDuration) {
    isBowing = false;
  }


  // 歌うべきかどうかの判定
  const shouldStartSinging = isStoppedInSpotlight && timeStoppedInSpotlight > 0 && millis() - timeStoppedInSpotlight > songDelay && !isAngry && !currentSong && !isBowing;
  const isSinging = currentSong && currentSong.isPlaying();

  // サウンドの再生・停止処理
  if (shouldStartSinging) {
    currentSong = random(songs);
    currentSong.play();
    singingStartFrame = frameCount; 
  } 
  
  if ((!isStoppedInSpotlight || isAngry) && currentSong) {
    currentSong.stop();
    currentSong = null;
  }
  
  if (!isAngry && !isBowing) {
    stickmanX = lerp(stickmanX, targetX, 0.04);
    stickmanY = lerp(stickmanY, targetY, 0.04);
  }
  
  drawSpotlight();

  moved = dist(stickmanX, stickmanY, prevStickmanX, prevStickmanY);
  drawStickman(stickmanX, stickmanY, moved, isAngry, isSinging, isBowing, singingStartFrame, bowStartTime);

  prevStickmanX = stickmanX;
  prevStickmanY = stickmanY;
}

/**
 * 蝶ネクタイをした棒人間を描画する関数
 */
function drawStickman(x, y, moved, isAngry, isSinging, isBowing, startFrame, bowStartTime) {
  push();
  translate(x, y);

  const s = 0.7;
  // タッチまたはマウスの座標を使用
  let currentX = targetX;
  let currentY = targetY;
  const isInSpotlight = dist(x, y, currentX, currentY) < spotlightRadius;
  const bodyColor = isInSpotlight ? 0 : 255;
  const tieColor = isInSpotlight ? 0 : 255;

  stroke(bodyColor);
  strokeWeight(2);
  noFill();

  if (isBowing) {
    const timeSinceBowStarted = millis() - bowStartTime;
    const halfBow = bowDuration / 2;
    let progress = 0; 
    if (timeSinceBowStarted < halfBow) {
      progress = map(timeSinceBowStarted, 0, halfBow, 0, 1);
    } else {
      progress = map(timeSinceBowStarted, halfBow, bowDuration, 1, 0);
    }
    const bodyTilt = progress * 0.1;
    const frontKneeBend = progress * 1.3;
    const frontArmBend = progress * 2.2;
    const backArmAngle = progress * 1.9;
    const backLegAngle = progress * 0.9;
    push();
    rotate(bodyTilt);
    ellipse(0, -30 * s, 30 * s, 30 * s);
    fill(tieColor); noStroke();
    triangle(0, -15 * s, -10 * s, -22 * s, -10 * s, -8 * s);
    triangle(0, -15 * s, 10 * s, -22 * s, 10 * s, -8 * s);
    stroke(bodyColor); strokeWeight(2);
    line(0, -15 * s, 0, 20 * s);
    push(); translate(0, -5 * s); rotate(backArmAngle); line(0, 0, 0, 25 * s); pop();
    push(); translate(0, -5 * s); rotate(-0.8); line(0, 0, 0, 13 * s); translate(0, 13 * s); rotate(-frontArmBend); line(0, 0, 0, 13 * s); pop();
    push(); translate(0, 20 * s); rotate(backLegAngle); line(0, 0, 0, 25 * s); pop();
    push(); translate(0, 20 * s); rotate(-0.5); line(0, 0, 0, 15 * s); translate(0, 15 * s); rotate(frontKneeBend); line(0, 0, 0, 15 * s); pop();
    pop();
  } else {
    // -- お辞儀以外の通常描画 --
    line(0, -15 * s, 0, 20 * s); // 体
    ellipse(0, -30 * s, 30 * s, 30 * s); // 頭

    fill(tieColor); noStroke();
    triangle(0, -15 * s, -10 * s, -22 * s, -10 * s, -8 * s);
    triangle(0, -15 * s, 10 * s, -22 * s, 10 * s, -8 * s);

    stroke(bodyColor); strokeWeight(2);

    if (moved > 0.1) {
      const animSpeed = 0.4;
      const legSwing = sin(frameCount * animSpeed);
      push(); translate(0, 20 * s); rotate(legSwing * 0.5); line(0, 0, 0, 15 * s); translate(0, 15 * s); rotate(map(cos(frameCount * animSpeed), -1, 1, -0.2, 1)); line(0, 0, 0, 15 * s); pop();
      push(); translate(0, 20 * s); rotate(-legSwing * 0.5); line(0, 0, 0, 15 * s); translate(0, 15 * s); rotate(map(cos(frameCount * animSpeed + PI), -1, 1, -0.2, 1)); line(0, 0, 0, 15 * s); pop();
      push(); translate(0, -5 * s); rotate(-legSwing * 0.6); line(0, 0, 0, 13 * s); translate(0, 13 * s); rotate(map(cos(frameCount * animSpeed + PI), -1, 1, 0, 1.2)); line(0, 0, 0, 13 * s); pop();
      push(); translate(0, -5 * s); rotate(legSwing * 0.6); line(0, 0, 0, 13 * s); translate(0, 13 * s); rotate(map(cos(frameCount * animSpeed), -1, 1, 0, 1.2)); line(0, 0, 0, 13 * s); pop();
    } else {
      if (isAngry) {
        push(); translate(0, -5 * s); rotate(-1.5); line(0, 0, 0, 13 * s); translate(0, 13 * s); rotate(2.2); line(0, 0, 0, 13 * s); pop();
        push(); translate(0, -5 * s); rotate(1.5); line(0, 0, 0, 13 * s); translate(0, 13 * s); rotate(-2.2); line(0, 0, 0, 13 * s); pop();
        line(0, 20 * s, 5 * s, 40 * s);
        const stomp = abs(sin(frameCount * 0.4)) * 10 * s;
        push(); translate(-5 * s, 40 * s - stomp); line(0, 0, 0, -20*s); pop();
      } else if (isSinging) {
        // ★変更点: 歌い始めのポーズを滑らかにするための準備アニメーション
        const prepDuration = 30; // 30フレーム(約0.5秒)かけて準備
        const timeSinceSinging = frameCount - startFrame;
        const prepProgress = constrain(map(timeSinceSinging, 0, prepDuration, 0, 1), 0, 1);

        // 口パクは準備が終わってから開始
        if (prepProgress >= 1) {
          const mouthAnimStartFrame = startFrame + prepDuration;
          const mouthHeight = map(sin((frameCount - mouthAnimStartFrame) * 0.2 - HALF_PI), -1, 1, 2 * s, 12 * s);
          push(); fill(bodyColor); noStroke(); ellipse(0, -30 * s, 8 * s, mouthHeight); pop();
        }

        const singMotion = sin(frameCount * 0.5) * 2 * s;

        // 腕を静止状態から歌唱ポーズまで徐々に動かす
        const leftArmAngle = map(prepProgress, 0, 1, 0.5, -2.0);
        const rightArmAngle = map(prepProgress, 0, 1, -0.5, 2.0);
        const leftElbowAngle = map(prepProgress, 0, 1, 0.2, -0.5);
        const rightElbowAngle = map(prepProgress, 0, 1, -0.2, 0.5);

        push(); translate(0, -5 * s); rotate(leftArmAngle); line(0, 0, 0, 13 * s); translate(0, 13 * s); rotate(leftElbowAngle); line(0, 0, 0, 13 * s + singMotion); pop();
        push(); translate(0, -5 * s); rotate(rightArmAngle); line(0, 0, 0, 13 * s); translate(0, 13 * s); rotate(rightElbowAngle); line(0, 0, 0, 13 * s + singMotion); pop();
        
        // 足はまっすぐ
        line(0, 20 * s, -5 * s, 40 * s);
        line(0, 20 * s, 5 * s, 40 * s);
      } else {
        // 通常の静止ポーズ
        line(0, -5 * s, -5 * s, 8 * s); line(-5 * s, 8 * s, -5 * s, 21 * s);
        line(0, -5 * s, 5 * s, 8 * s); line(5 * s, 8 * s, 5 * s, 21 * s);
        line(0, 20 * s, -5 * s, 30 * s); line(-5 * s, 30 * s, -5 * s, 40 * s);
        line(0, 20 * s, 5 * s, 30 * s); line(5 * s, 30 * s, 5 * s, 40 * s);
      }
    }
  }
  
  pop();
}

function drawSpotlight() {
  fill(255);
  noStroke();
  ellipse(targetX, targetY, spotlightRadius * 2);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

