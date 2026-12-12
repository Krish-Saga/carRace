const camera = document.getElementById("camera");
const ctx = camera.getContext("2d");
camera.width = 480;
camera.height = 270;
const img = new Image();
img.src = `/Car.png`;
img.onload = function () {
    requestAnimationFrame(gameLoop);
};
const backCamera = {
    x: 0,
    y: 5.1,
    z: 0,
    behind: 6,
    pitch: (20 * Math.PI) / 180,
    followSpeed: 7,
    focalLenght: 234,
};

img.onerror = function () {
    console.error("Failed to load image at:", img.src);
};

const car = {
    x: 240,
    y: 135,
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
    tractionFast: 2.5,
    tractionSlow: 10,
    wheelBase: 65,
};
const keys = new Set();
window.addEventListener("keydown", (ev) => {
    keys.add(ev.key.toLowerCase());
});
window.addEventListener("keyup", (ev) => {
    keys.delete(ev.key.toLowerCase()); // this gets the button we are pressing right know to get the current movement player is doing
});

function drawCar() {
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);
    ctx.drawImage(img, -18, -17.5, 36, 55);
    ctx.restore();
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
function drawRoad() {
    ctx.fillStyle = "#5b9654";
    ctx.fillRect(0, 0, 480, 270); // Drawing Grass
    //Road shoulders drawing

    ctx.fillStyle = "#b7ad91";
    ctx.beginPath();
    ctx.moveTo(218, 65);
    ctx.lineTo(262, 65);
    ctx.lineTo(410, 270);
    ctx.lineTo(70, 270);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#45474b";
    ctx.beginPath();
    ctx.moveTo(222, 65);
    ctx.lineTo(258, 65);
    ctx.lineTo(390, 270);
    ctx.lineTo(90, 270);
    ctx.closePath;
    ctx.fill();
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

    ctx.clearRect(0, 0, camera.width, camera.height);
    drawRoad();
    drawCar();

    requestAnimationFrame(gameLoop);
}
