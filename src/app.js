const camera = document.getElementById("camera");
const ctx = camera.getContext("2d");
camera.width = 480;
camera.height = 270;
ctx.fillStyle = "#5b9654";
ctx.fillRect(0, 0, camera.width, camera.height);
ctx.imageSmoothingEnabled = false;
ctx.fillStyle = "#b7ad91"; //Sideway rectangle with bigger size illusion of sideways it is actually  a whole triangle under ashphalt road got you
ctx.fillRect(160, 0, 160, 270);
ctx.fillStyle = "#45474b"; // this colors the road that is covering sideway triangle and giving road illusion
ctx.fillRect(168, 0, 144, 270);
ctx.fillStyle = "#e8dfbd"; // This adds thin rectangles usually painted on road actually the loop after this does that it just changes brush color lol

for (let y = 0; y < 270; y += 24) {
    ctx.fillRect(239, y, 2, 12);
}

const img = new Image();
img.src = `/Car.png`;
img.onload = function () {
    ctx.drawImage(img, 100, 100, 36, 35);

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
    enginerPower: 900,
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
// This  function is moving car forward
function drawCar() {
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);
    ctx.drawImage(img, -18, -17.5, 36, 35);
    ctx.restore();
}
function moveForward() {
    if (keys.has("w")) {
        car.y -= 2;
    }

    if (keys.has("s")) {
        car.y -= -2;
    }
}
function drawRoad() {
    ctx.fillStyle = "#5b9654";
    ctx.fillRect(0, 0, 480, 270);

    ctx.fillStyle = "#b7ad91";
    ctx.fillRect(160, 0, 160, 270);

    ctx.fillStyle = "#45474b";
    ctx.fillRect(168, 0, 144, 270);

    ctx.fillStyle = "#e8dfbd";

    for (let y = 0; y < 270; y += 24) {
        ctx.fillRect(239, y, 2, 12);
    }
}
function gameLoop() {
    moveForward();

    ctx.clearRect(0, 0, camera.width, camera.height);

    drawRoad();
    drawCar();

    requestAnimationFrame(gameLoop);
}
