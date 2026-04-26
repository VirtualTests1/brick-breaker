/*-----------------------------------------
canvas element
------------------------------------------*/
const canvasEl = document.querySelector('#canvas')
const ctx = canvasEl.getContext('2d')

canvasEl.width = canvasEl.clientWidth
canvasEl.height = canvasEl.width / 2


/*-----------------------------------------
variables
------------------------------------------*/
let numOfPlayers = '1'
let currentPlayer = '1'

let maxLives = 3
let obstacleCount = 3

const players = {
    1: {
        playerName: 'player one',
        score: 0,
        lives: [1, 1, 1],
        bricks: []
    }, 
    '-1': {
        playerName: 'player two',
        score: 0,
        lives: [1, 1, 1],
        bricks: []
    }
}

const winner = []

let currentDifficulty = 'easy'

let launchMode = 'mouse'

let autoSwingAngle = 90
let autoSwingDirection = 1
let autoSwingSpeed = 1.5

let randomLaunchAngle = 90

let gameState = 'waiting'
let isAnimating = false

let mouseX = 0
let mouseY = 0

let bgFlashColors = []
let bgFlashTimer = null

let predictionPathFading = false
let predictionPathOpacity = 0.5

const difficulties = {
    easy: {
        ballRadius: canvasEl.height / 60, 
        ballVX: 1, 
        ballVY: 3, 
        paddleWidth: canvasEl.width / 10,
        paddleSpeed: 5,
        ballSpeed: 4
    }, 
    medium: {
        ballRadius: canvasEl.height / 70, 
        ballVX: 2, 
        ballVY: 6, 
        paddleWidth: canvasEl.width / 12, 
        paddleSpeed: 7,
        ballSpeed: 6
    }, 
    hard: {
        ballRadius: canvasEl.height / 80, 
        ballVX: 3, 
        ballVY: 9, 
        paddleWidth: canvasEl.width / 15, 
        paddleSpeed: 9,
        ballSpeed: 8
    }
}

const paddle = {
    x: canvasEl.width / 2 - (difficulties[currentDifficulty].paddleWidth / 2),
    y: canvasEl.height - 20,
    width: canvasEl.width / 10,
    height: 10,
    vxl: 0,
    vxr: 0
}

const ball = {
    y: paddle.y - difficulties[currentDifficulty].ballRadius - 1,
    x: canvasEl.width / 2,
    radius: canvasEl.height / 50,
    vx: -2,
    vy: -4
}

const brickLayout = {
    x: canvasEl.width * .055, 
    y: canvasEl.height * .05, 
    width: canvasEl.width * .04472,
    height: canvasEl.height * .04111,
    xOffset: canvasEl.width * .005, 
    yOffset: canvasEl.height * .01,
    rows: 9,
    columns: 18, 
    colors:['#e92e3d', '#ff9300','#ffcf02', '#00993c', '#5eb99b', '#028fe1', '#0052bc', '#995cc7', '#e64388']
}

let obstacles = []

const soundStats = {
    status: 'on',
    volumeLevel: 0.5
}

const sounds = {
    brickSound: new Audio('sounds/zapsplat_multimedia_game_blip_generic_tone_008_17644.mp3'), 
    hitSound: new Audio('sounds/zapsplat_multimedia_game_blip_generic_tone_006_17642.mp3'), 
    gameOverSound: new Audio ('sounds/game-over-arcade-6435.mp3'), 
    winSound: new Audio('sounds/esm_8_bit_small_win_arcade_80s_simple_alert_notification_game.mp3'), 
    loseLifeSound: new Audio('sounds/blip-131856.mp3'),
    switchPlayerSound: new Audio('sounds/zapsplat_multimedia_game_sound_switch_plastic_click_002_79561.mp3')
}

/*-----------------------------------------
cached DOM elements
------------------------------------------*/
const scoreEl = document.querySelector('#score')
const lifeEls = document.querySelectorAll('.life')
const playerEl = document.querySelector('#player')
const introModal = document.querySelector('#intro-modal')
const startBtn = document.querySelector('.start-button')
const menu = document.querySelector('.side-menu')
const menuBtn = document.querySelector('#menu-button')
const closeBtn = document.querySelector('#close-button')
const diffBtnCont = document.querySelector('#diff-button-container')
const diffBtns = document.querySelectorAll('.diff-button')
const playerBtnCont = document.querySelector('#player-button-container')
const playerBtns = document.querySelectorAll('.player-button')
const soundBtnCont = document.querySelector('#sound-button-container')
const soundBtns = document.querySelectorAll('.sound-button')
const volSlider = document.querySelector('#volume')
const gameOverModal = document.querySelector('#game-over-modal')
const loseRestartBtn = document.querySelector('#lose-restart')
const winnerModal = document.querySelector('#winner-modal')
const winRestartBtn = document.querySelector('#win-restart')

const launchModeRadios = document.querySelectorAll('input[name="launchMode"]')
const obstacleCountSlider = document.querySelector('#obstacle-count')
const obstacleCountDisplay = document.querySelector('#obstacle-count-display')
const livesEditInput = document.querySelector('#lives-edit')
const applyLivesBtn = document.querySelector('#apply-lives')
const livesContainer = document.querySelector('#lives-container')

/*-----------------------------------------
event listeners
------------------------------------------*/
startBtn.addEventListener('click', toggleIntroModal)
loseRestartBtn.addEventListener('click', restartGame)
winRestartBtn.addEventListener('click', restartGame)
menuBtn.addEventListener('click', toggleMenu)
closeBtn.addEventListener('click', toggleMenu)

diffBtnCont.addEventListener('click', (e) => {
    if (e.target.nodeName !== 'BUTTON') return
    currentDifficulty = e.target.id
    setMenuSelections()
    clearCanvas()
    setDifficulty()
    restartGame()
})

playerBtnCont.addEventListener('click', (e) => {
    if (e.target.nodeName !== 'BUTTON') return
    const val = e.target.id.replace(/players-/, '')
    numOfPlayers = val
    setMenuSelections()
    restartGame()
})

soundBtnCont.addEventListener('click', (e) => {
    if (e.target.nodeName !== 'BUTTON') return
    const val = e.target.id.replace(/sound-/, '')
    soundStats.status = val
    if(val === 'off') volSlider.value = 0
    if(val === 'on') volSlider.value = soundStats.volumeLevel * 100
    setMenuSelections()
})

volSlider.addEventListener('change', setVolume)

document.addEventListener('keydown', (e) => {
    if(e.code === 'ArrowLeft' && paddle.x >= 0) paddle.vxl = difficulties[currentDifficulty].paddleSpeed * -1
    if(e.code === 'ArrowRight' && paddle.x + paddle.width <= canvasEl.width) paddle.vxr = difficulties[currentDifficulty].paddleSpeed
})

document.addEventListener('keyup', (e) => {
    if(e.code == 'ArrowLeft') paddle.vxl = 0
    if(e.code == 'ArrowRight') paddle.vxr = 0
})

document.addEventListener('keydown', (e) => {
    if(e.code == 'Space' && introModal.style.display === 'none' && gameState === 'waiting') {
        launchBall()
    }
})

canvasEl.addEventListener('mousemove', (e) => {
    const rect = canvasEl.getBoundingClientRect()
    mouseX = (e.clientX - rect.left) * (canvasEl.width / rect.width)
    mouseY = (e.clientY - rect.top) * (canvasEl.height / rect.height)
})

canvasEl.addEventListener('click', (e) => {
    if (introModal.style.display === 'none' && menu.style.display !== 'block') {
        if (gameState === 'waiting') {
            launchBall()
        }
    }
})

launchModeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        launchMode = e.target.value
        if (gameState === 'waiting') {
            if (launchMode === 'random') {
                randomLaunchAngle = Math.random() * 180
            }
        }
    })
})

obstacleCountSlider.addEventListener('input', (e) => {
    obstacleCountDisplay.textContent = e.target.value
})

obstacleCountSlider.addEventListener('change', (e) => {
    const newCount = parseInt(e.target.value)
    obstacleCount = newCount
    obstacleCountDisplay.textContent = obstacleCount
    
    if (gameState === 'waiting') {
        regenerateObstaclesWithoutTouchingNormalBricks()
    }
})

function regenerateObstaclesWithoutTouchingNormalBricks() {
    const savedBricks = JSON.parse(JSON.stringify(players[currentPlayer].bricks))
    
    obstacles = []
    const allBrickPositions = []
    
    for(let i = 0; i < brickLayout.rows; i++) {
        for(let j = 0; j < brickLayout.columns; j++) {
            const centerColumn = Math.floor(brickLayout.columns / 2)
            const centerRange = 2
            if (j >= centerColumn - centerRange && j <= centerColumn + centerRange) {
                continue
            }
            
            const hasBrick = savedBricks[i] && savedBricks[i].some(b => b.col === j)
            if (!hasBrick) {
                continue
            }
            
            allBrickPositions.push({ row: i, col: j })
        }
    }
    
    for (let i = allBrickPositions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[allBrickPositions[i], allBrickPositions[j]] = [allBrickPositions[j], allBrickPositions[i]]
    }
    
    const selectedPositions = allBrickPositions.slice(0, obstacleCount)
    
    selectedPositions.forEach(pos => {
        const x = brickLayout.x + pos.col * (brickLayout.width + brickLayout.xOffset)
        const y = brickLayout.y + pos.row * (brickLayout.height + brickLayout.yOffset)
        
        obstacles.push({
            x: x,
            y: y,
            width: brickLayout.width,
            height: brickLayout.height,
            row: pos.row,
            col: pos.col
        })
        
        if (players[currentPlayer].bricks[pos.row]) {
            players[currentPlayer].bricks[pos.row] = players[currentPlayer].bricks[pos.row].filter(b => b.col !== pos.col)
        }
    })
    
    clearCanvas()
    drawGame()
}

function applyNewLives(newLives) {
    if (newLives >= 1 && newLives <= 10) {
        const oldMaxLives = maxLives
        maxLives = newLives
        
        for(let player in players) {
            const currentLivesCount = players[player].lives.filter(l => l === 1).length
            players[player].lives = []
            
            for(let i = 0; i < maxLives; i++) {
                if (i < currentLivesCount) {
                    players[player].lives.push(1)
                } else {
                    players[player].lives.push(0)
                }
            }
        }
        
        livesEditInput.value = maxLives
        updateLivesDisplay()
    }
}

applyLivesBtn.addEventListener('click', () => {
    const newLives = parseInt(livesEditInput.value)
    applyNewLives(newLives)
})

livesContainer.addEventListener('click', (e) => {
    if (gameState === 'waiting' || gameState === 'playing') {
        const currentLivesNum = players[currentPlayer].lives.filter(l => l === 1).length
        const input = prompt(`设置生命值 (1-10)，当前: ${currentLivesNum}/${maxLives}`)
        if (input !== null) {
            const newLives = parseInt(input)
            if (!isNaN(newLives) && newLives >= 1 && newLives <= 10) {
                for(let player in players) {
                    const remainingLives = players[player].lives.filter(l => l === 1).length
                    players[player].lives = []
                    for(let i = 0; i < newLives; i++) {
                        if (i < remainingLives) {
                            players[player].lives.push(1)
                        } else {
                            players[player].lives.push(0)
                        }
                    }
                }
                maxLives = newLives
                livesEditInput.value = maxLives
                updateLivesDisplay()
            }
        }
    }
})

document.addEventListener('click', (e) => {
    if (menu.style.display === 'block' && 
        !menu.contains(e.target) && 
        !menuBtn.contains(e.target)) {
        toggleMenu()
    }
})

/*-----------------------------------------
helper functions
------------------------------------------*/
function getLaunchAngle() {
    switch(launchMode) {
        case 'mouse':
            return calculateMouseAngle()
        case 'random':
            return randomLaunchAngle
        case 'auto':
            return autoSwingAngle
        default:
            return 90
    }
}

function calculateMouseAngle() {
    const paddleCenterX = paddle.x + paddle.width / 2
    const paddleCenterY = paddle.y
    const dx = mouseX - paddleCenterX
    const dy = mouseY - paddleCenterY
    let angle = Math.atan2(-dy, dx) * (180 / Math.PI)
    if (angle < 0 || angle > 180) {
        angle = 90
    }
    return angle
}

function angleToVelocity(angle, speed) {
    const radians = angle * (Math.PI / 180)
    return {
        vx: speed * Math.cos(radians),
        vy: -speed * Math.sin(radians)
    }
}

function generateObstacles() {
    obstacles = []
    const allBrickPositions = []
    
    for(let i = 0; i < brickLayout.rows; i++) {
        for(let j = 0; j < brickLayout.columns; j++) {
            const centerColumn = Math.floor(brickLayout.columns / 2)
            const centerRange = 2
            if (j >= centerColumn - centerRange && j <= centerColumn + centerRange) {
                continue
            }
            allBrickPositions.push({ row: i, col: j })
        }
    }
    
    for (let i = allBrickPositions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[allBrickPositions[i], allBrickPositions[j]] = [allBrickPositions[j], allBrickPositions[i]]
    }
    
    const selectedPositions = allBrickPositions.slice(0, obstacleCount)
    
    selectedPositions.forEach(pos => {
        const x = brickLayout.x + pos.col * (brickLayout.width + brickLayout.xOffset)
        const y = brickLayout.y + pos.row * (brickLayout.height + brickLayout.yOffset)
        
        obstacles.push({
            x: x,
            y: y,
            width: brickLayout.width,
            height: brickLayout.height,
            row: pos.row,
            col: pos.col
        })
    })
}

function isPositionObstacle(row, col) {
    return obstacles.some(obs => obs.row === row && obs.col === col)
}

function predictTrajectory() {
    if (gameState !== 'waiting') return []
    
    const angle = getLaunchAngle()
    const speed = difficulties[currentDifficulty].ballSpeed
    const velocity = angleToVelocity(angle, speed)
    
    let simBall = {
        x: ball.x,
        y: ball.y,
        vx: velocity.vx,
        vy: velocity.vy,
        radius: ball.radius
    }
    
    const path = [{ x: simBall.x, y: simBall.y }]
    let hasCollided = false
    let maxSteps = 1000
    let steps = 0
    let wallBounceCount = 0
    const maxWallBounces = 2
    
    while (steps < maxSteps && !hasCollided) {
        const stepSize = 0.5
        let subSteps = 2
        
        for (let sub = 0; sub < subSteps && !hasCollided; sub++) {
            simBall.x += simBall.vx * stepSize
            simBall.y += simBall.vy * stepSize
            steps++
            
            if (simBall.x + simBall.radius >= canvasEl.width) {
                simBall.x = canvasEl.width - simBall.radius
                simBall.vx *= -1
                if (wallBounceCount < maxWallBounces) {
                    path.push({ x: simBall.x, y: simBall.y, collision: 'wall' })
                    wallBounceCount++
                } else {
                    hasCollided = true
                }
            } else if (simBall.x - simBall.radius <= 0) {
                simBall.x = simBall.radius
                simBall.vx *= -1
                if (wallBounceCount < maxWallBounces) {
                    path.push({ x: simBall.x, y: simBall.y, collision: 'wall' })
                    wallBounceCount++
                } else {
                    hasCollided = true
                }
            }
            
            if (simBall.y - simBall.radius < 0) {
                simBall.y = simBall.radius
                simBall.vy *= -1
                if (wallBounceCount < maxWallBounces) {
                    path.push({ x: simBall.x, y: simBall.y, collision: 'wall' })
                    wallBounceCount++
                } else {
                    hasCollided = true
                }
            }
            
            let hitBrick = false
            for (let rowIdx = 0; rowIdx < players[currentPlayer].bricks.length && !hitBrick; rowIdx++) {
                const row = players[currentPlayer].bricks[rowIdx]
                for (let brickIdx = 0; brickIdx < row.length && !hitBrick; brickIdx++) {
                    const brick = row[brickIdx]
                    if (checkPreciseBrickCollision(simBall, brick)) {
                        const collisionPoint = calculateExactCollisionPoint(simBall, brick, velocity)
                        path.push({ 
                            x: collisionPoint.x, 
                            y: collisionPoint.y, 
                            collision: 'brick', 
                            color: brick.color,
                            brickCenter: { x: brick.x + brick.width / 2, y: brick.y + brick.height / 2 }
                        })
                        hitBrick = true
                        hasCollided = true
                    }
                }
            }
            
            if (!hitBrick) {
                for (let obsIdx = 0; obsIdx < obstacles.length && !hitBrick; obsIdx++) {
                    const obs = obstacles[obsIdx]
                    if (checkPreciseBrickCollision(simBall, obs)) {
                        const collisionPoint = calculateExactCollisionPoint(simBall, obs, velocity)
                        path.push({ 
                            x: collisionPoint.x, 
                            y: collisionPoint.y, 
                            collision: 'obstacle',
                            brickCenter: { x: obs.x + obs.width / 2, y: obs.y + obs.height / 2 }
                        })
                        hitBrick = true
                        hasCollided = true
                    }
                }
            }
            
            if (simBall.y + simBall.radius > canvasEl.height) {
                path.push({ x: simBall.x, y: canvasEl.height, collision: 'bottom' })
                hasCollided = true
            }
        }
        
        if (!hasCollided && steps % 5 === 0) {
            path.push({ x: simBall.x, y: simBall.y })
        }
    }
    
    const lastPoint = path[path.length - 1]
    if (lastPoint && lastPoint.brickCenter) {
        path[path.length - 1] = {
            ...lastPoint,
            x: lastPoint.brickCenter.x,
            y: lastPoint.brickCenter.y
        }
    }
    
    return path
}

function checkPreciseBrickCollision(ballObj, brick) {
    const closestX = Math.max(brick.x, Math.min(ballObj.x, brick.x + brick.width))
    const closestY = Math.max(brick.y, Math.min(ballObj.y, brick.y + brick.height))
    
    const distanceX = ballObj.x - closestX
    const distanceY = ballObj.y - closestY
    const distanceSquared = (distanceX * distanceX) + (distanceY * distanceY)
    
    return distanceSquared <= (ballObj.radius * ballObj.radius)
}

function calculateExactCollisionPoint(ballObj, brick, velocity) {
    const ballCenterX = ballObj.x
    const ballCenterY = ballObj.y
    
    const brickLeft = brick.x
    const brickRight = brick.x + brick.width
    const brickTop = brick.y
    const brickBottom = brick.y + brick.height
    
    let testX = ballCenterX
    let testY = ballCenterY
    
    if (ballCenterX < brickLeft) testX = brickLeft
    else if (ballCenterX > brickRight) testX = brickRight
    
    if (ballCenterY < brickTop) testY = brickTop
    else if (ballCenterY > brickBottom) testY = brickBottom
    
    const dx = ballCenterX - testX
    const dy = ballCenterY - testY
    const dist = Math.sqrt(dx * dx + dy * dy)
    
    if (dist < ballObj.radius && dist > 0) {
        const ratio = ballObj.radius / dist
        return {
            x: testX + dx * ratio,
            y: testY + dy * ratio
        }
    }
    
    return { x: ballCenterX, y: ballCenterY }
}

function checkBrickCollision(ballObj, brick) {
    return ballObj.x + ballObj.radius >= brick.x && 
           ballObj.x - ballObj.radius <= brick.x + brick.width &&
           ballObj.y + ballObj.radius >= brick.y &&
           ballObj.y - ballObj.radius <= brick.y + brick.height
}

function drawPredictionPath(path) {
    if (path.length < 2 || predictionPathOpacity <= 0) return
    
    ctx.save()
    ctx.globalAlpha = predictionPathOpacity
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)'
    ctx.lineWidth = 2
    ctx.setLineDash([8, 4])
    
    ctx.beginPath()
    ctx.moveTo(path[0].x, path[0].y)
    
    for (let i = 1; i < path.length; i++) {
        ctx.lineTo(path[i].x, path[i].y)
    }
    
    ctx.stroke()
    ctx.setLineDash([])
    
    path.forEach((point, i) => {
        if (point.collision) {
            ctx.beginPath()
            ctx.arc(point.x, point.y, 6, 0, Math.PI * 2)
            
            if (point.collision === 'brick') {
                ctx.fillStyle = point.color || '#ffffff'
                ctx.strokeStyle = '#ffffff'
                ctx.lineWidth = 2
                ctx.fill()
                ctx.stroke()
                
                ctx.beginPath()
                ctx.arc(point.x, point.y, 10, 0, Math.PI * 2)
                ctx.strokeStyle = point.color || '#ffffff'
                ctx.globalAlpha = predictionPathOpacity * 0.4
                ctx.lineWidth = 1
                ctx.stroke()
                ctx.globalAlpha = predictionPathOpacity
            } else if (point.collision === 'obstacle') {
                ctx.fillStyle = '#64748b'
                ctx.strokeStyle = '#94a3b8'
                ctx.lineWidth = 2
                ctx.fill()
                ctx.stroke()
            } else if (point.collision === 'wall') {
                ctx.fillStyle = '#ffffff'
                ctx.fill()
            } else if (point.collision === 'bottom') {
                ctx.beginPath()
                ctx.moveTo(point.x - 8, point.y - 8)
                ctx.lineTo(point.x, point.y)
                ctx.lineTo(point.x + 8, point.y - 8)
                ctx.strokeStyle = '#ef4444'
                ctx.lineWidth = 3
                ctx.stroke()
            }
        }
    })
    
    ctx.restore()
}

function updateAutoSwing() {
    if (launchMode === 'auto' && gameState === 'waiting') {
        autoSwingAngle += autoSwingSpeed * autoSwingDirection
        if (autoSwingAngle >= 180) {
            autoSwingAngle = 180
            autoSwingDirection = -1
        } else if (autoSwingAngle <= 0) {
            autoSwingAngle = 0
            autoSwingDirection = 1
        }
    }
}

function flashBackground(color) {
    const uniqueColors = [...new Set([...bgFlashColors, color])]
    bgFlashColors = uniqueColors.slice(-5)
    
    if (bgFlashTimer) {
        clearTimeout(bgFlashTimer)
    }
    
    updateBackgroundFlash()
    
    bgFlashTimer = setTimeout(() => {
        bgFlashColors = []
        document.body.style.backgroundColor = getComputedStyle(document.documentElement).getPropertyValue('--bg-dark').trim()
        document.body.style.backgroundImage = 'none'
        document.body.style.boxShadow = 'none'
    }, 350)
}

function updateBackgroundFlash() {
    if (bgFlashColors.length === 0) return
    
    const colors = bgFlashColors.slice(-5)
    
    if (colors.length === 1) {
        const color = colors[0]
        document.body.style.backgroundColor = hexToRgba(color, 0.35)
        document.body.style.boxShadow = `inset 0 0 150px ${hexToRgba(color, 0.6)}`
        document.body.style.backgroundImage = 'none'
    } else {
        const colorString = colors.map(c => hexToRgba(c, 0.5)).join(', ')
        const angle = Math.random() * 360
        
        const radialGradients = colors.map((c, i) => {
            const x = 20 + (i % 3) * 30
            const y = 20 + Math.floor(i / 3) * 30
            return `radial-gradient(circle at ${x}% ${y}%, ${hexToRgba(c, 0.5)} 0%, transparent 50%)`
        })
        
        document.body.style.backgroundImage = radialGradients.join(', ')
        document.body.style.backgroundColor = hexToRgba(colors[0], 0.2)
        document.body.style.boxShadow = `inset 0 0 200px ${hexToRgba(colors[0], 0.4)}`
    }
}

function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function launchBall() {
    if (gameState !== 'waiting') return
    
    const angle = getLaunchAngle()
    const speed = difficulties[currentDifficulty].ballSpeed
    const velocity = angleToVelocity(angle, speed)
    
    ball.vx = velocity.vx
    ball.vy = velocity.vy
    
    gameState = 'playing'
    predictionPathFading = true
    
    animate()
}

function updateLivesDisplay() {
    const livesCount = players[currentPlayer].lives.length
    
    while (livesContainer.children.length > 1) {
        if (livesContainer.lastChild.id && livesContainer.lastChild.id.includes('life')) {
            livesContainer.removeChild(livesContainer.lastChild)
        } else {
            break
        }
    }
    
    const firstLife = document.querySelector('#first-life')
    if (firstLife) {
        firstLife.parentElement.removeChild(firstLife)
    }
    const secondLife = document.querySelector('#second-life')
    if (secondLife) {
        secondLife.parentElement.removeChild(secondLife)
    }
    const thirdLife = document.querySelector('#third-life')
    if (thirdLife) {
        thirdLife.parentElement.removeChild(thirdLife)
    }
    
    players[currentPlayer].lives.forEach((life, i) => {
        const lifeDiv = document.createElement('div')
        lifeDiv.className = 'life' + (life === 0 ? ' empty' : '')
        lifeDiv.id = `life-${i}`
        livesContainer.appendChild(lifeDiv)
    })
}

/*-----------------------------------------
game functions
------------------------------------------*/

function init() {
    setCanvasSize()
    addBricksToArr()
    generateObstacles()
    setDifficulty()
    displayCurrentPlayer()
    updateLivesDisplay()
    
    gameState = 'waiting'
    isAnimating = false
    predictionPathFading = false
    predictionPathOpacity = 0.5
    
    if (launchMode === 'random') {
        randomLaunchAngle = Math.random() * 180
    }
    
    ball.x = paddle.x + paddle.width / 2
    ball.y = paddle.y - ball.radius - 1
    
    clearCanvas()
    drawGame()
    gameLoop()
}

function gameLoop() {
    const introHidden = introModal.style.display === 'none' || 
                        window.getComputedStyle(introModal).display === 'none'
    const winnerHidden = winnerModal.style.display === 'none' || 
                         window.getComputedStyle(winnerModal).display === 'none'
    const gameOverHidden = gameOverModal.style.display === 'none' || 
                           window.getComputedStyle(gameOverModal).display === 'none'
    
    if (!introHidden || !winnerHidden || !gameOverHidden) {
        requestAnimationFrame(gameLoop)
        return
    }
    
    updateAutoSwing()
    
    if (gameState === 'waiting') {
        let needsRedraw = false
        
        if (paddle.vxl !== 0 || paddle.vxr !== 0) {
            const oldX = paddle.x
            paddle.x += paddle.vxr
            paddle.x += paddle.vxl
            
            if(paddle.x <= 0){
                paddle.vxl = 0
                paddle.x = 0
            }
            if(paddle.x + paddle.width >= canvasEl.width){
                paddle.vxr = 0
                paddle.x = canvasEl.width - paddle.width
            }
            
            if (oldX !== paddle.x) {
                needsRedraw = true
            }
        }
        
        const expectedBallX = paddle.x + paddle.width / 2
        const expectedBallY = paddle.y - ball.radius - 1
        if (Math.abs(ball.x - expectedBallX) > 0.1 || Math.abs(ball.y - expectedBallY) > 0.1) {
            ball.x = expectedBallX
            ball.y = expectedBallY
            needsRedraw = true
        }
        
        if (needsRedraw || !isAnimating) {
            clearCanvas()
            drawGame()
        }
    }
    
    if (predictionPathFading && predictionPathOpacity > 0) {
        predictionPathOpacity -= 0.02
        if (predictionPathOpacity < 0) predictionPathOpacity = 0
    }
    
    requestAnimationFrame(gameLoop)
}

function drawGame() {
    drawPaddle()
    drawBall()
    drawBricks()
    drawObstacles()
    
    if (gameState === 'waiting') {
        const path = predictTrajectory()
        drawPredictionPath(path)
    }
}

function resetScreen() {
    setCanvasSize()
    displayCurrentPlayer()
    updateLivesDisplay()
    
    gameState = 'waiting'
    predictionPathFading = false
    predictionPathOpacity = 0.5
    
    if (launchMode === 'random') {
        randomLaunchAngle = Math.random() * 180
    }
    
    drawGame()
}

function setCanvasSize() {
    canvasEl.width = canvasEl.clientWidth
    canvasEl.height = canvasEl.width / 2
}

function clearCanvas() {
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height)
}

function addBricksToArr() {
    for(let player in players) {
        players[player].bricks = []
        brickLayout.x = canvasEl.width * .055
        brickLayout.y = canvasEl.height * .05
        
        for(i = 0; i < brickLayout.rows; i++) {
            const brickRow = []
            for(j = 0; j < brickLayout.columns; j++) {
                const brick = {
                    x: brickLayout.x,
                    y: brickLayout.y,
                    width: brickLayout.width,
                    height: brickLayout.height,
                    color: brickLayout.colors[i],
                    row: i,
                    col: j
                }
                brickRow.push(brick)
                brickLayout.x += brickLayout.width + brickLayout.xOffset
            }
            players[player].bricks.push(brickRow)
            brickLayout.y += brickLayout.height + brickLayout.yOffset
            brickLayout.x = canvasEl.width * .055
        }
        brickLayout.y = canvasEl.height * .05
    }
}

function drawPaddle() {
    ctx.save()
    
    ctx.shadowColor = '#6366f1'
    ctx.shadowBlur = 15
    ctx.shadowOffsetY = 0
    
    const gradient = ctx.createLinearGradient(paddle.x, paddle.y, paddle.x, paddle.y + paddle.height)
    gradient.addColorStop(0, '#818cf8')
    gradient.addColorStop(0.5, '#6366f1')
    gradient.addColorStop(1, '#4f46e5')
    
    ctx.fillStyle = gradient
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height)
    
    ctx.shadowBlur = 0
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height * 0.3)
    
    ctx.strokeStyle = '#a5b4fc'
    ctx.lineWidth = 2
    ctx.strokeRect(paddle.x, paddle.y, paddle.width, paddle.height)
    
    ctx.restore()
}

function drawBall() {
    ctx.beginPath()
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2, true)
    
    const gradient = ctx.createRadialGradient(
        ball.x - ball.radius * 0.3, 
        ball.y - ball.radius * 0.3, 
        0, 
        ball.x, 
        ball.y, 
        ball.radius
    )
    gradient.addColorStop(0, '#ffffff')
    gradient.addColorStop(0.5, '#e2e8f0')
    gradient.addColorStop(1, '#94a3b8')
    
    ctx.fillStyle = gradient
    ctx.shadowColor = '#ffffff'
    ctx.shadowBlur = 15
    ctx.fill()
    ctx.shadowBlur = 0
}

function drawBricks() {
    players[currentPlayer].bricks.forEach((row) => {
        row.forEach((brick) => {
            ctx.fillStyle = brick.color
            ctx.shadowColor = brick.color
            ctx.shadowBlur = 5
            
            const gradient = ctx.createLinearGradient(
                brick.x, brick.y, 
                brick.x, brick.y + brick.height
            )
            gradient.addColorStop(0, brick.color)
            gradient.addColorStop(1, shadeColor(brick.color, -20))
            
            ctx.fillStyle = gradient
            ctx.fillRect(brick.x, brick.y, brick.width, brick.height)
            ctx.shadowBlur = 0
            
            ctx.strokeStyle = shadeColor(brick.color, 20)
            ctx.lineWidth = 1
            ctx.strokeRect(brick.x, brick.y, brick.width, brick.height)
        })
    })
}

function drawObstacles() {
    obstacles.forEach((obs) => {
        const gradient = ctx.createLinearGradient(obs.x, obs.y, obs.x + obs.width, obs.y + obs.height)
        gradient.addColorStop(0, '#64748b')
        gradient.addColorStop(0.5, '#475569')
        gradient.addColorStop(1, '#334155')
        
        ctx.fillStyle = gradient
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height)
        
        ctx.strokeStyle = '#94a3b8'
        ctx.lineWidth = 2
        ctx.strokeRect(obs.x + 1, obs.y + 1, obs.width - 2, obs.height - 2)
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)'
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height * 0.3)
        
        ctx.fillStyle = '#64748b'
        ctx.beginPath()
        ctx.arc(obs.x + obs.width * 0.2, obs.y + obs.height * 0.2, 3, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(obs.x + obs.width * 0.8, obs.y + obs.height * 0.2, 3, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(obs.x + obs.width * 0.2, obs.y + obs.height * 0.8, 3, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(obs.x + obs.width * 0.8, obs.y + obs.height * 0.8, 3, 0, Math.PI * 2)
        ctx.fill()
    })
}

function shadeColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16)
    const amt = Math.round(2.55 * percent)
    const R = (num >> 16) + amt
    const G = (num >> 8 & 0x00FF) + amt
    const B = (num & 0x0000FF) + amt
    
    return '#' + (
        0x1000000 +
        (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
        (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
        (B < 255 ? (B < 1 ? 0 : B) : 255)
    ).toString(16).slice(1)
}

function animate() {
    if (gameState !== 'playing') return
    
    isAnimating = true
    clearCanvas()
    animateBall()
    animatePaddle()
    animateBricks()
    drawObstacles()
    
    if (predictionPathOpacity > 0) {
        const path = predictTrajectory()
        drawPredictionPath(path)
    }
    
    checkForWinner()
    displayCurrentPlayer()
    
    if(ball.y - ball.radius > canvasEl.height) {
        ball.x = canvasEl.width / 2
        ball.y = paddle.y - difficulties[currentDifficulty].ballRadius - 1
        paddle.x = canvasEl.width / 2 - (difficulties[currentDifficulty].paddleWidth / 2)
        loseLife()
        isAnimating = false
        resetScreen()
        
    } else if(winnerModal.style.display === 'block' || gameOverModal.style.display === 'block') {
        isAnimating = false
        return
    } else if(winner.length > 0 && winner.includes(players[currentPlayer].playerName) === true) {
        currentPlayer *= -1
        ball.x = canvasEl.width / 2
        ball.y = paddle.y - difficulties[currentDifficulty].ballRadius - 1
        paddle.x = canvasEl.width / 2 - (difficulties[currentDifficulty].paddleWidth / 2)
        isAnimating = false
        resetScreen()
    } else {
        requestAnimationFrame(animate)
    }
}

function animateBall() {
    drawBall()
    
    ball.x += ball.vx
    ball.y += ball.vy
    
    if(ball.x + ball.radius >= canvasEl.width || ball.x - ball.radius <= 0) {
        ball.vx *= -1
        if(soundStats.status === 'on') sounds.hitSound.play()
    }
    
    if(ball.y - ball.radius < 0) {
        ball.vy *= -1
        if(soundStats.status === 'on') sounds.hitSound.play()
    }
    
    if (ball.x + ball.radius > paddle.x && 
        ball.x - ball.radius < paddle.x + paddle.width && 
        ball.y + ball.radius > paddle.y && 
        ball.y - ball.radius < paddle.y + paddle.height) {
        
        const paddleCenter = paddle.x + paddle.width / 2
        const hitPosition = (ball.x - paddleCenter) / (paddle.width / 2)
        const clampedHit = Math.max(-1, Math.min(1, hitPosition))
        
        const maxAngle = 60
        const baseSpeed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy)
        
        const angle = -90 + (clampedHit * maxAngle)
        const radians = angle * (Math.PI / 180)
        
        ball.vx = baseSpeed * Math.cos(radians)
        ball.vy = baseSpeed * Math.sin(radians)
        
        if (ball.vy > 0) {
            ball.vy = -ball.vy
        }
        
        if(soundStats.status === 'on') sounds.hitSound.play()
        
    } else if (ball.x + ball.radius >= paddle.x && 
        ball.x - ball.radius <= paddle.x + paddle.width * .01 &&
        ball.y + ball.radius >= paddle.y && 
        ball.y - ball.radius <= paddle.y + paddle.height) {
            ball.vx = -Math.abs(ball.vx)
            if(soundStats.status === 'on') sounds.hitSound.play()
    } else if (ball.x + ball.radius >= paddle.x + paddle.width * .99 && 
        ball.x - ball.radius <= paddle.x + paddle.width &&
        ball.y + ball.radius >= paddle.y &&
        ball.y - ball.radius <= paddle.y + paddle.height) {
            ball.vx = Math.abs(ball.vx)
            if(soundStats.status === 'on') sounds.hitSound.play()
    } 
}

function animatePaddle() {
    paddle.x += paddle.vxr
    paddle.x += paddle.vxl
    
    if(paddle.x <= 0){
        paddle.vxl = 0
        paddle.x = 0
    }
    if(paddle.x + paddle.width >= canvasEl.width){
        paddle.vxr = 0
        paddle.x = canvasEl.width - paddle.width
    }
    
    drawPaddle()
}

function animateBricks() {
    drawBricks()
    
    players[currentPlayer].bricks.forEach((row, i) => {
        for (let j = row.length - 1; j >= 0; j--) {
            const brick = row[j]
            if (checkBallBrickCollision(brick)) {
                handleBrickHit(brick, row, j)
            }
        }
    })
    
    obstacles.forEach((obs) => {
        if (checkBallBrickCollision(obs)) {
            handleObstacleHit(obs)
        }
    })
}

function checkBallBrickCollision(brick) {
    return ball.x + ball.radius >= brick.x && 
           ball.x - ball.radius <= brick.x + brick.width &&
           ball.y + ball.radius >= brick.y &&
           ball.y - ball.radius <= brick.y + brick.height
}

function handleBrickHit(brick, row, index) {
    const brickCenterX = brick.x + brick.width / 2
    const brickCenterY = brick.y + brick.height / 2
    
    const overlapLeft = (ball.x + ball.radius) - brick.x
    const overlapRight = (brick.x + brick.width) - (ball.x - ball.radius)
    const overlapTop = (ball.y + ball.radius) - brick.y
    const overlapBottom = (brick.y + brick.height) - (ball.y - ball.radius)
    
    const minOverlapX = Math.min(overlapLeft, overlapRight)
    const minOverlapY = Math.min(overlapTop, overlapBottom)
    
    if (minOverlapX < minOverlapY) {
        ball.vx *= -1
    } else {
        ball.vy *= -1
    }
    
    flashBackground(brick.color)
    
    ctx.clearRect(brick.x, brick.y, brick.width, brick.height)
    row.splice(index, 1)
    players[currentPlayer].score += 100
    
    if(soundStats.status === 'on') sounds.brickSound.play()
}

function handleObstacleHit(obs) {
    const overlapLeft = (ball.x + ball.radius) - obs.x
    const overlapRight = (obs.x + obs.width) - (ball.x - ball.radius)
    const overlapTop = (ball.y + ball.radius) - obs.y
    const overlapBottom = (obs.y + obs.height) - (ball.y - ball.radius)
    
    const minOverlapX = Math.min(overlapLeft, overlapRight)
    const minOverlapY = Math.min(overlapTop, overlapBottom)
    
    if (minOverlapX < minOverlapY) {
        ball.vx *= -1
    } else {
        ball.vy *= -1
    }
    
    if(soundStats.status === 'on') sounds.hitSound.play()
}
                
function loseLife() {
    const lifeIdx = players[currentPlayer].lives.indexOf(1)
    
    switch (numOfPlayers) {
        case '1':
            if(lifeIdx === -1) {
                gameOver()
            } else {
                players[currentPlayer].lives[lifeIdx] = 0
                if(soundStats.status === 'on') sounds.loseLifeSound.play()
            }
            break
        case '2':
            if(players[currentPlayer].playerName === 'player two' && lifeIdx === -1) {
                if(winner.length === 0) gameOver()
                else showWinner()
            } else {
                players[currentPlayer].lives[lifeIdx] = 0
                if(soundStats.status === 'on') sounds.loseLifeSound.play()
                
                if(winner.length === 0) {
                    currentPlayer *= -1
                    if(soundStats.status === 'on') sounds.switchPlayerSound.play()
                }
                break
            }
    } 
}
    
function checkForWinner() {
    for(let player in players) {
        let rowsCleared = 0
        players[player].bricks.forEach((row) => {
            if(row.length === 0) rowsCleared++
        })
        
        const totalBricks = players[player].bricks.reduce((sum, row) => sum + row.length, 0)
        if (totalBricks <= 0 && rowsCleared === brickLayout.rows) {
            if(winner.includes(players[player].playerName) === false) {
                winner.push(players[player].playerName)
            }
            
            if(numOfPlayers == 1 || winner.length > 1) showWinner()
        }
    }
}

function gameOver() {
    if(soundStats.status === 'on') sounds.gameOverSound.play()
    gameOverModal.style.display = 'flex'
}

function showWinner() {
    const winnerEl = document.querySelector('#winner')
    const winType = document.querySelector('#win-type')
    
    if(winner.length > 1) {
        winType.innerText = `it's a tie`
        winnerEl.innerText = 'congrats to both players'
    } else {
        winType.innerText = 'we have a winner'
        winnerEl.innerText = `congrats ${winner[0]}`
    }
    
    if(soundStats.status === 'on') sounds.winSound.play()
    winnerModal.style.display = 'flex'
}

function displayCurrentPlayer() {
    playerEl.innerText = players[currentPlayer].playerName
    scoreEl.innerHTML = `score: ${players[currentPlayer].score}`
    
    updateLivesDisplay()
}

function restartGame() {
    clearCanvas()
    
    gameOverModal.style.display = 'none'
    winnerModal.style.display = 'none'
    
    for(let player in players) {
        players[player].bricks.splice(0, players[player].bricks.length)
        players[player].score = 0
        players[player].lives = []
        for(let i = 0; i < maxLives; i++) {
            players[player].lives.push(1)
        }
    }
    
    brickLayout.x = canvasEl.width * .055, 
    brickLayout.y = canvasEl.height * .05, 
    
    ball.x = canvasEl.width / 2
    
    currentPlayer = 1
    
    winner.splice(0, winner.length)
    
    obstacles = []
    predictionPathFading = false
    predictionPathOpacity = 0.5
    
    init()
}


/*------ DOM-focused functions ------*/

function toggleIntroModal() {
    if(introModal.style.display === 'none' || introModal.style.display === '') {
        introModal.style.display = 'flex'
    } else {
        introModal.style.display = 'none'
        gameState = 'waiting'
        isAnimating = false
        
        setDifficulty()
        
        clearCanvas()
        drawGame()
        
        if (launchMode === 'random') {
            randomLaunchAngle = Math.random() * 180
        }
    }
}

function toggleMenu() {
    setMenuSelections()
    if(menu.style.display === 'none' || menu.style.display === '') {
        menu.style.display = 'block'
    } else {
        menu.style.display = 'none'
    }
} 

function setMenuSelections() {
    diffBtns.forEach((btn) =>{
        if (btn.id == currentDifficulty) {
            btn.classList.add('active')
        } else {
            btn.classList.remove('active')
        }
    })

    playerBtns.forEach((btn) =>{
        const val = btn.id.replace(/players-/, '')
        if (val == numOfPlayers) {
            btn.classList.add('active')
        } else {
            btn.classList.remove('active')
        }
    })

    soundBtns.forEach((btn) =>{
        const val = btn.id.replace(/sound-/, '')
        if (val == soundStats.status) {
            btn.classList.add('active')
        } else {
            btn.classList.remove('active')
        }
    })
    
    launchModeRadios.forEach((radio) => {
        radio.checked = (radio.value === launchMode)
    })
}

function setDifficulty() {
    paddle.y = canvasEl.height - 30
    paddle.width = difficulties[currentDifficulty].paddleWidth
    paddle.x = canvasEl.width / 2 - (difficulties[currentDifficulty].paddleWidth / 2)
    
    ball.radius = difficulties[currentDifficulty].ballRadius
    ball.x = paddle.x + paddle.width / 2
    ball.y = paddle.y - ball.radius - 2
    ball.vx = difficulties[currentDifficulty].ballVX
    ball.vy = difficulties[currentDifficulty].ballVY
}

function setVolume() {
    soundStats.volume = volSlider.value / 100

    for(let sound in sounds) {
        sounds[sound].volume = soundStats.volume
    }

    if(soundStats.volume === 0) soundStats.status =  'off'
    else soundStats.status = 'on'

    setMenuSelections()
}

init()
