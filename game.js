const config = {
  type: Phaser.AUTO,
  width: 480,
  height: 640,
  backgroundColor: '#f8f8f8',
  scene: {
    preload: preload,
    create: create,
    update: update
  }
};

const game = new Phaser.Game(config);

function preload() {
  this.load.image('candy1', 'assets/candy1.png');
  this.load.image('candy2', 'assets/candy2.png');
  this.load.image('candy3', 'assets/candy3.png');
  this.load.image('candy_striped', 'assets/candy_striped.png');
  this.load.image('candy_rainbow', 'assets/candy_rainbow.png');
}

function create() {
  this.boardSize = 8;
  this.tileSize = 60;
  this.board = [];
  this.selectedCandy = null;
  this.score = 0;
  this.movesLeft = 20;
  this.targetScore = 200;

  this.scoreText = this.add.text(10, 600, 'Pontuação: 0', { fontSize: '20px', fill: '#000' });
  this.movesText = this.add.text(250, 600, 'Movimentos: 20', { fontSize: '20px', fill: '#000' });

  for (let y = 0; y < this.boardSize; y++) {
    this.board[y] = [];
    for (let x = 0; x < this.boardSize; x++) {
      const candyType = Phaser.Math.Between(1, 3);
      const candy = this.add.image(
        x * this.tileSize + this.tileSize / 2,
        y * this.tileSize + this.tileSize / 2,
        `candy${candyType}`
      );
      candy.type = candyType;
      candy.setInteractive();
      candy.xIndex = x;
      candy.yIndex = y;
      candy.on('pointerdown', () => handleCandyClick.call(this, candy));
      this.board[y][x] = candy;
    }
  }

  this.checkMatches();
}

function update() {}

function handleCandyClick(candy) {
  if (!this.selectedCandy) {
    this.selectedCandy = candy;
    candy.setTint(0x00ff00);
  } else {
    if (areAdjacent(this.selectedCandy, candy)) {
      swapCandies.call(this, this.selectedCandy, candy);
      this.movesLeft--;
      this.movesText.setText('Movimentos: ' + this.movesLeft);
      this.checkMatches();
      checkGameOver.call(this);
    }
    this.selectedCandy.clearTint();
    this.selectedCandy = null;
  }
}

function areAdjacent(c1, c2) {
  const dx = Math.abs(c1.xIndex - c2.xIndex);
  const dy = Math.abs(c1.yIndex - c2.yIndex);
  return dx + dy === 1;
}

function swapCandies(c1, c2) {
  let tempType = c1.type;
  c1.type = c2.type;
  c2.type = tempType;
  c1.setTexture(`candy${c1.type}`);
  c2.setTexture(`candy${c2.type}`);
}

function checkMatches() {
  let matches = [];
  for (let y = 0; y < this.boardSize; y++) {
    for (let x = 0; x < this.boardSize - 2; x++) {
      let type = this.board[y][x].type;
      if (type === this.board[y][x+1].type && type === this.board[y][x+2].type) {
        matches.push([y,x],[y,x+1],[y,x+2]);
      }
    }
  }
  for (let x = 0; x < this.boardSize; x++) {
    for (let y = 0; y < this.boardSize - 2; y++) {
      let type = this.board[y][x].type;
      if (type === this.board[y+1][x].type && type === this.board[y+2][x].type) {
        matches.push([y,x],[y+1,x],[y+2,x]);
      }
    }
  }

  if (matches.length > 0) {
    matches.forEach(([y,x]) => {
      if (this.board[y][x]) {
        this.board[y][x].destroy();
        this.board[y][x] = null;
        this.score += 10;
      }
    });
    this.scoreText.setText('Pontuação: ' + this.score);
    this.fillBoard();
  }
}

function fillBoard() {
  for (let y = this.boardSize - 1; y >= 0; y--) {
    for (let x = 0; x < this.boardSize; x++) {
      if (this.board[y][x] === null) {
        const candyType = Phaser.Math.Between(1, 3);
        const candy = this.add.image(
          x * this.tileSize + this.tileSize / 2,
          -this.tileSize,
          `candy${candyType}`
        );
        candy.type = candyType;
        candy.setInteractive();
        candy.xIndex = x;
        candy.yIndex = y;
        candy.on('pointerdown', () => handleCandyClick.call(this, candy));
        this.board[y][x] = candy;
        this.tweens.add({
          targets: candy,
          y: y * this.tileSize + this.tileSize / 2,
          duration: 300,
          ease: 'Bounce'
        });
      }
    }
  }
  this.checkMatches();
}

function checkGameOver() {
  if (this.score >= this.targetScore) {
    this.add.text(120, 300, '🎉 Você venceu!', { fontSize: '32px', fill: '#008000' });
    this.scene.pause();
  } else if (this.movesLeft <= 0) {
    this.add.text(120, 300, '💀 Fim de jogo!', { fontSize: '32px', fill: '#800000' });
    this.scene.pause();
  }
}
