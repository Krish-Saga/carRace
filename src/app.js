const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
canvas.width = 480;
canvas.height = 270;
const img = new Image();
img.src = `Car.png`;
img.onload = function () {
    requestAnimationFrame(gameLoop);
};
const roadCanvas = {
    horizon: 65, // Where the road and sky lookks like they kissed each other
    depth: 180, // focal lenght : ) highschool physics where lens shows small and large relative to  distance
    height: 205, // Controls how quickly the road approaches bottom of the screen
    roadHalfWidth: 150, // Half width of the road in world's unit
};

const car = {
    x: canvas.width / 2,
    y: canvas.height - 45,
    angle: 0,
    velocityX: 0,
    velocityY: 0,
    steeringAngle: 15,
    enginePower: 900,
    friction: -55,
    drag: -0.06,
    braking: -450,
    maxSpeedReverse: 250,
    slipSpeed: 400,
};
// ========= This function registers the keys=====
const keys = new Set();
window.addEventListener("keydown", (ev) => {
    keys.add(ev.key.toLowerCase());
});
window.addEventListener("keyup", (ev) => {
    keys.delete(ev.key.toLowerCase()); // this gets the button we are pressing right know to get the current movement player is doing
});

// ===================ENDS===============================
// ============ This Draws the CAR ==================
function drawCar() {
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);
    ctx.drawImage(img, -30, -40, 60, 60);
    ctx.restore();
}
// ============= This moves the car==========

function projectPoint(worldX, z) {
    const scale = roadCanvas.depth / z; // This calculates scale using magnification formula here Z is the distance from the eye
    const screenX = canvas.width / 2 + worldX * scale;
    const screenY = roadCanvas.horizon + roadCanvas.height * scale;
    return {
        x: screenX,
        y: screenY,
        scale: scale,
    };
}
function drawingRoadSegments(zNear, zFar, halfWidth, color) {
    const nearLeft = projectPoint(-halfWidth, zNear);
    const nearRight = projectPoint(halfWidth, zNear);
    const farLeft = projectPoint(-halfWidth, zFar);

    const farRight = projectPoint(halfWidth, zFar);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(farLeft.x, farLeft.y);
    ctx.lineTo(farRight.x, farRight.y);
    ctx.lineTo(nearRight.x, nearRight.y);
    ctx.lineTo(nearLeft.x, nearLeft.y);
    ctx.closePath();
    ctx.fill();
}
function generateRoad() {
    const segmentLength = 40;
    for (let z = 1800; z > 180; z -= segmentLength) {
        drawingRoadSegments(
            z - segmentLength,
            z,
            roadCanvas.roadHalfWidth,
            "#45474b",
        );
    }
}
function moveCar() {
    // This  function is moving car forward and back
    if (keys.has("w")) {
        car.y -= 2;
    }

    if (keys.has("s")) {
        car.y += 2;
    }
}
// =========== ENDS ================
function drawEnviroment() {
    ctx.fillStyle = "#87ceeb";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    generateRoad();
    // ctx.fillStyle = "#b7ad91";
    // ctx.beginPath();
    // ctx.moveTo(218, 65);
    // ctx.lineTo(262, 65);
    // ctx.lineTo(410, 270);
    // ctx.lineTo(70, 270);
    // ctx.closePath();
    // ctx.fill();
    // // ====== This is creating of asphalt road ==============
    // ctx.fillStyle = "#45474b";
    // ctx.beginPath();
    // ctx.moveTo(222, 65);
    // ctx.lineTo(258, 65);
    // ctx.lineTo(390, 270);
    // ctx.lineTo(90, 270);
    // ctx.closePath();
    // ctx.fill();
    // // ============================================
    //
    // ctx.fillStyle = "#e8dfbd";
    // for (let i = 0; i < 8; i++) {
    //     const t = i / 8;
    //     const y = 65 + t * 205;
    //     const nextY = y + 4 + t * 10;
    //     const width = 1 + t * 3;
    //     ctx.beginPath();
    //     ctx.moveTo(240 - width / 2, y);
    //     ctx.lineTo(240 + width / 2, y);
    //     ctx.lineTo(240 + width / 2, nextY);
    //     ctx.lineTo(240 - width / 2, nextY);
    //     ctx.closePath();
    //     ctx.fill();
    // }
}
function rotateCar() {
    if (keys.has("a")) {
        car.x -= 2.5;
    }
    if (keys.has("d")) {
        car.x += 2.5;
    }
}

function gameLoop() {
    rotateCar();
    moveCar();

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const farPoint = projectPoint(0, 1800);
    const nearPoint = projectPoint(0, 180);
    drawEnviroment();

    drawCar();
    requestAnimationFrame(gameLoop);
}
