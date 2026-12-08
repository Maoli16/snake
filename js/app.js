
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const CELL = 20;
const COUNT = 20;
const SPEED = 70;

let snake;
let dir;
let nextDir;
let food;
let score;
let timer;
let lastMove = 0;
let gameRunning = false;

const scoreElement = document.getElementById("score");
const bestElement = document.getElementById("best");
const resultsElement = document.getElementById("results");
const restartButton = document.getElementById("restart");

//завантаження результатів
function loadResults() {
    try {
        const data = JSON.parse(localStorage.getItem("snakeResults"));
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

//збереження результатів
function saveResult(points) {
    try {
        const results = loadResults();

        results.push({
            points: points,
            date: new Date().toLocaleString("uk-UA")
        });

        localStorage.setItem("snakeResults", JSON.stringify(results));
        showResults();
    } catch (error) {
        console.log("Помилка збереження");
    }
}

//результати
function showResults() {
    const results = loadResults();

    bestElement.textContent = Math.max(
        0,
        ...results.map(r => Number(r.points) || 0)
    );

    resultsElement.innerHTML = "";

    results.slice(-10).reverse().forEach(result => {
        const li = document.createElement("li");
        li.textContent = `${result.points} очок — ${result.date}`;
        resultsElement.appendChild(li);
    });
}

//створення їжі
function placeFood() {
    do {
        food = {
            x: Math.floor(Math.random() * COUNT),
            y: Math.floor(Math.random() * COUNT)
        };
    } while (
        snake.some(part => part.x === food.x && part.y === food.y)
    );
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    //їжа
    ctx.fillStyle = "red";
    ctx.fillRect(
        food.x * CELL,
        food.y * CELL,
        CELL - 2,
        CELL - 2
    );

    //змія
    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? "#aaffaa" : "#39d353";

        ctx.fillRect(
            part.x * CELL,
            part.y * CELL,
            CELL - 2,
            CELL - 2
        );
    });
}

//початок
function start() {
    clearInterval(timer);

    snake = [{ x: 10, y: 10 }];

    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };

    score = 0;
    scoreElement.textContent = score;

    placeFood();

    gameRunning = true;
    lastMove = 0;

    draw();

    timer = setInterval(update, SPEED);
}

function update() {
    if (!gameRunning) return;

    dir = nextDir;

    const head = {
        x: snake[0].x + dir.x,
        y: snake[0].y + dir.y
    };

    // зіткнення зі стінами
    if (
        head.x < 0 ||
        head.y < 0 ||
        head.x >= COUNT ||
        head.y >= COUNT
    ) {
        gameOver();
        return;
    }

    const ateFood =
        head.x === food.x && head.y === food.y;

    const body = ateFood ? snake : snake.slice(0, -1);

    //зіткнення з собою
    if (body.some(part =>
        part.x === head.x && part.y === head.y
    )) {
        gameOver();
        return;
    }

    snake.unshift(head);

    if (ateFood) {
        score++;
        scoreElement.textContent = score;
        placeFood();
    } else {
        snake.pop();
    }

    draw();
}

//завершення
function gameOver() {
    gameRunning = false;
    clearInterval(timer);

    saveResult(score);

    setTimeout(() => {
        alert("Гру завершено! Рахунок: " + score);
    }, 50);
}

//WASD
document.addEventListener("keydown", function(e) {
    const key = e.key.toLowerCase();

    const directions = {
        w: { x: 0, y: -1 },
        s: { x: 0, y: 1 },
        a: { x: -1, y: 0 },
        d: { x: 1, y: 0 }
    };

    if (key in directions) {
        e.preventDefault();
    } else {
        return;
    }

    const newDir = directions[key];

    if (
        newDir.x === -dir.x &&
        newDir.y === -dir.y
    ) {
        return;
    }

    nextDir = newDir;
});

//перезапуск
restartButton.addEventListener("click", start);

//запуск
showResults();
start();
