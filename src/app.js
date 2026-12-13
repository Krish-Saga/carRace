const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
canvas.width = 480;
canvas.height = 270;
const img = new Image();
ctx.imageSmoothingEnabled = false;
img.src = `black-car.png`;
img.onload = function () {
    requestAnimationFrame(gameLoop);
};
const roadCanvas = {
    horizon: 95, // Where the road and sky  kisses each other
    depth: 200, // focal lenght : ) highschool physics where lens shows small and large relative to  distance
    height: 165, // Controls how quickly the road approaches bottom of the screen
    roadHalfWidth: 400, // Half width of the road in world's unit
    roadPosition: 0, // This intilizates the start position of road to make them move later
    roadSpeed: 300, // this shows the moving speed of road runs road moves actually car doesn't this is true in real life that's why on jumping you fall cuz the road moved and blahhhhhhh.
    roadSections: createRoadSections(),
};
const camera = {
    position: 180,
    areaAhead: 1620,
    x: 0,
    angle: 0,
};
// This gets the length of last section
roadCanvas.trackLength =
    roadCanvas.roadSections[roadCanvas.roadSections.length - 1].start +
    roadCanvas.roadSections[roadCanvas.roadSections.length - 1].length;
// ============== ENDS ==============
// ========== This function creates road sections with curves ============
function createRoadSections() {
    const sections = [];
    let distance = 0;
    let currentX = 0;
    for (let i = 0; i < 100; i++) {
        const length = 400 + Math.random() * 700;
        let shift = (Math.random() - 0.5) * 600;
        if (currentX > -250) {
            shift = -Math.random() * 300;
        }
        if (currentX < -250) {
            shift = Math.random() * 300;
        }
        sections.push({
            start: distance,
            length: length,
            startX: currentX,
            shift: shift,
        });
        currentX += shift;
        distance += length;
    }
    // This calculates the final road length so we can restart
    const returnLength = Math.max(3000, Math.abs(currentX) * 8);

    sections.push({
        start: distance,
        length: returnLength,
        startX: currentX,
        shift: -currentX,
    });
    return sections;
}
// ============= Ends =================

function roadCurve(distance) {
    // This formula feels so complex but it is not looks like this and have to do this cuz of javascript it can give negative remainder so have to make sure it is positive
    distance =
        ((distance % roadCanvas.trackLength) + roadCanvas.trackLength) %
        roadCanvas.trackLength;
    for (const section of roadCanvas.roadSections) {
        const sectionEnd = section.start + section.length;
        if (distance >= section.start && distance <= sectionEnd) {
            const progress = (distance - section.start) / section.length;
            const smooth = progress * progress * (3 - 2 * progress);
            return section.startX + section.shift * smooth;
        }
    }
    return 0;
}
function projectRoadPoint(worldX, z) {
    const distance = roadCanvas.roadPosition + (1800 - z);
    const roadCenter = roadCurve(distance);
    const cameraCenter = roadCurve(roadCanvas.roadPosition + (1800 - 180));
    return projectPoint(worldX + roadCenter - cameraCenter, z);
}

const car = {
    x: canvas.width / 2,
    y: canvas.height - 45,
    speed: 0,
    frameX: 64,
    maxSpeed: 2000,
    acceleration: 400,
    angle: 0,
    velocityX: 0,
    velocityY: 0,
    steeringAngle: 15,
    enginePower: 900,
    friction: -55,
    drag: -0.06,
    braking: 900,
    maxSpeedReverse: 250,
    slipSpeed: 400,
};
function updateSpeed(deltaTime) {
    if (keys.has("w")) {
        car.speed += car.acceleration * deltaTime;
    }

    if (keys.has("s")) {
        car.speed -= car.braking * deltaTime;
    }
    car.speed = Math.max(0, Math.min(car.maxSpeed, car.speed));
}

// ========= This function registers the keys=====
const keys = new Set();
window.addEventListener("keydown", (ev) => {
    keys.add(ev.key.toLowerCase());
});
window.addEventListener("keyup", (ev) => {
    keys.delete(ev.key.toLowerCase()); // this gets the button we are pressing right know to get the current movement player is doing
});
function moveRoad(deltaTime) {
    roadCanvas.roadPosition += car.speed * deltaTime;
}

// ===================ENDS===============================
// ============ This Draws the CAR ==================
function drawCar() {
    const carWidth = 80;
    const carHeight = 45;
    ctx.save();
    ctx.drawImage(
        img,
        car.frameX,
        0,
        64,
        32,
        car.x - carWidth / 2,
        car.y - carHeight / 2,
        carWidth,
        carHeight,
    );
    ctx.restore();
}
// ============= This moves the car==========
// This also converts  world coordinates into canvas coordinates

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

// ==================== ENDS===============
// ======= Road polygon drawing function
function drawingRoadPolygon(nearLeft, nearRight, farLeft, farRight, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(farLeft.x, farLeft.y);
    ctx.lineTo(farRight.x, farRight.y);
    ctx.lineTo(nearRight.x, nearRight.y);
    ctx.lineTo(nearLeft.x, nearLeft.y);
    ctx.closePath();
    ctx.fill();
}
// ================ ENDS==================

// This calculates the four corners of each segment you see on road
function drawingRoadSegments(zNear, zFar, halfWidth, color, shoulderColor) {
    // This is calculating the shoulder corners
    const shoulderLeftNear = projectRoadPoint(-halfWidth - 12, zNear);
    const shoulderRightNear = projectRoadPoint(halfWidth + 12, zNear);
    const shoulderLeftFar = projectRoadPoint(-halfWidth - 12, zFar);

    const shoulderRightFar = projectRoadPoint(halfWidth + 12, zFar);
    drawingRoadPolygon(
        shoulderLeftNear,
        shoulderRightNear,
        shoulderLeftFar,
        shoulderRightFar,
        shoulderColor,
    );
    const nearLeft = projectRoadPoint(-halfWidth, zNear);
    const nearRight = projectRoadPoint(halfWidth, zNear);

    const farLeft = projectRoadPoint(-halfWidth, zFar);
    const farRight = projectRoadPoint(halfWidth, zFar);

    drawingRoadPolygon(nearLeft, nearRight, farLeft, farRight, color);
}
// ==================== ENDS===============

// Creates the sequence of roads line by line ( remember it doesn't calculate it just creates new segmenets by calling drawingRoadSegments with new values)
function generateRoad() {
    const segmentLength = 50;
    const roadOffset = roadCanvas.roadPosition % segmentLength;
    for (let z = 1800; z > 180; z -= segmentLength) {
        const zFar = z - roadOffset;
        const zNear = zFar - segmentLength;
        let segmenetIndex = Math.floor(
            (z - roadOffset + roadCanvas.roadPosition) / segmentLength,
        );
        const alternateRoadSegment = Math.floor(segmenetIndex / 3) % 2;
        const roadColor = "#45474b";
        const shoulderColor = alternateRoadSegment ? "white" : "red";
        drawingRoadSegments(
            zNear,
            zFar,
            roadCanvas.roadHalfWidth,
            roadColor,
            shoulderColor,
        );
    }
}
// This is calling generates road to actually generating road haha : ) lol
// =========== ENDS ================
function drawEnviroment() {
    ctx.fillStyle = "#87ceeb";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    generateRoad();
}
// ======= This function steers the car in left right just doesn't changes car looks for now =========
function steerCar(deltaTime) {
    const streeringSpeed = 180;

    if (keys.has("a")) {
        car.x -= streeringSpeed * deltaTime;
        car.frameX = 0;
        console.log(car.frameX);
    } else if (keys.has("d")) {
        car.x += streeringSpeed * deltaTime;
        car.frameX = 128;
    } else {
        car.frameX = 64;
    }
    car.x = Math.max(105, Math.min(375, car.x));
}
// ================ ENDS ================
let lastTime = 0;
function gameLoop(timestamp) {
    const deltaTime = Math.min((timestamp - lastTime) / 1000, 0.05);
    updateSpeed(deltaTime);
    steerCar(deltaTime);
    moveRoad(deltaTime);
    lastTime = timestamp;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawEnviroment();
    drawCar();
    requestAnimationFrame(gameLoop);
}
