const camera = document.getElementById("camera");
const ctx = camera.getContext("2d");
camera.width = 480;
camera.height = 270;
const img = new Image();
img.src = `/Car.png`;
img.onload = function () {
    requestAnimationFrame(gameLoop);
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
    ctx.rotate(car.angle + Math.PI / 2);
    ctx.drawImage(img, -18, -17.5, 36, 35);
    ctx.restore();
}
function moveCar(delta) {
    // This  function is moving car forward and back
    const speed = 120;
    const forwardX = Math.sin(car.angle);
    const forwardY = -Math.cos(car.angle);
    if (keys.has("w")) {
        car.x += forwardX * speed * delta;

        car.y += forwardY * speed * delta;
    }

    if (keys.has("s")) {
        car.x -= forwardX * speed * delta;

        car.y -= forwardY * speed * delta;
    }
}
function drawRoad() {
    ctx.fillStyle = "#5b9654";
    ctx.fillRect(0, 0, 480, 270); // Drawing Grass

    ctx.fillStyle = "#b7ad91";
    ctx.fillRect(160, 0, 160, 270); //Drawing sideways strips

    ctx.fillStyle = "#45474b";
    ctx.fillRect(168, 0, 144, 270); //drawing asphalt road

    ctx.fillStyle = "#e8dfbd";

    for (let y = 0; y < 270; y += 24) {
        ctx.fillRect(239, y, 2, 12); //drawing lines on road
    }
}
function rotateCar(delta) {
    if (keys.has("a")) {
        car.angle -= 2.5 * delta;
    }
    if (keys.has("d")) {
        car.angle += 2.5 * delta;
    }
}
let lastTime = 0;

function gameLoop(timestamp) {
    const delta = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    rotateCar(delta);
    moveCar(delta);

    ctx.clearRect(0, 0, camera.width, camera.height);
    drawRoad();
    drawCar();

    requestAnimationFrame(gameLoop);
}
