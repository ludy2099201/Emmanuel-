// Difficulty settings: Number of cells to REMOVE
const DIFFICULTIES = {
    easy: 40,
    medium: 50,
    hard: 60,
};

let currentPuzzle = []; // To store the puzzle with removed cells
let solution = [];      // To store the full solution

document.addEventListener('DOMContentLoaded', () => {
    console.log('Sudoku game initialized!');

    const newGameBtn = document.getElementById('new-game-btn');
    const checkSolutionBtn = document.getElementById('check-solution-btn');
    const difficultySelect = document.getElementById('difficulty-select');

    function startNewGame() {
        if (!difficultySelect) {
            console.error("Difficulty select element not found.");
            // Default to medium if selector is missing, or handle error appropriately
            generatePuzzle('medium');
        } else {
            const selectedDifficulty = difficultySelect.value;
            generatePuzzle(selectedDifficulty); // Sets global currentPuzzle and solution
        }
        displayPuzzle(currentPuzzle);      // Displays the new puzzle
    }

    if (newGameBtn) {
        newGameBtn.addEventListener('click', startNewGame);
    } else {
        console.error("'new-game-btn' not found.");
    }

    if (checkSolutionBtn) {
        checkSolutionBtn.addEventListener('click', () => {
            if (currentPuzzle && currentPuzzle.length > 0) {
                checkSolution();
            } else {
                // This case should ideally not be reached if a game is started on load
                alert("Please start a new game first.");
            }
        });
    } else {
        console.error("'check-solution-btn' not found.");
    }

    // Start a game with the default selected difficulty when the page loads
    startNewGame();
});


function displayPuzzle(puzzleToDisplay) {
    const gridContainer = document.getElementById('sudoku-grid');
    gridContainer.innerHTML = '';

    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = i;
            cell.dataset.col = j;

            if (puzzleToDisplay[i][j] !== 0) {
                cell.textContent = puzzleToDisplay[i][j];
                cell.classList.add('prefilled');
            } else {
                const input = document.createElement('input');
                input.type = 'text';
                input.classList.add('input-cell');
                input.maxLength = 1;
                input.addEventListener('input', handleInput);
                cell.appendChild(input);
            }

            if ((i + 1) % 3 === 0 && i < 8) {
                cell.style.borderBottom = '2px solid black';
            }
            if ((j + 1) % 3 === 0 && j < 8) {
                cell.style.borderRight = '2px solid black';
            }

            gridContainer.appendChild(cell);
        }
    }
}

function handleInput(event) {
    const inputElement = event.target;
    const cell = inputElement.parentElement;
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);

    let value = inputElement.value;

    if (!/^[1-9]?$/.test(value)) {
        inputElement.value = '';
        value = '';
    }

    const numValue = value === '' ? 0 : parseInt(value);

    if (currentPuzzle && currentPuzzle[row] && typeof currentPuzzle[row][col] !== 'undefined') {
        currentPuzzle[row][col] = numValue;
        console.log(`Updated currentPuzzle[${row}][${col}] to ${numValue}`);
        cell.classList.remove('invalid-cell');
        // inputElement.classList.remove('invalid-cell'); // Handled by .cell.invalid-cell .input-cell style
    } else {
        console.error("Error: currentPuzzle is not properly initialized or structure is incorrect.", {row, col, value});
    }
}

function isPlacementValid(board, number, r, c) {
    for (let i = 0; i < 9; i++) {
        if (i !== c && board[r][i] === number) return false;
    }
    for (let i = 0; i < 9; i++) {
        if (i !== r && board[i][c] === number) return false;
    }
    const boxRowStart = Math.floor(r / 3) * 3;
    const boxColStart = Math.floor(c / 3) * 3;
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            const curRow = boxRowStart + i;
            const curCol = boxColStart + j;
            if ((curRow !== r || curCol !== c) && board[curRow][curCol] === number) {
                return false;
            }
        }
    }
    return true;
}

function checkSolution() {
    let allCellsValid = true;
    let isComplete = true;
    const cellElements = document.querySelectorAll('#sudoku-grid .cell');

    cellElements.forEach(cellDiv => {
        cellDiv.classList.remove('invalid-cell');
        // No need to remove from input specifically if CSS handles .cell.invalid-cell .input-cell
    });

    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            const cellValue = currentPuzzle[r][c];
            const cellDiv = document.querySelector(`#sudoku-grid .cell[data-row='${r}'][data-col='${c}']`);

            if (cellValue === 0) {
                isComplete = false;
                continue;
            }
            if (!isPlacementValid(currentPuzzle, cellValue, r, c)) {
                allCellsValid = false;
                if (cellDiv && !cellDiv.classList.contains('prefilled')) {
                    cellDiv.classList.add('invalid-cell');
                }
            }
        }
    }

    if (!allCellsValid) {
        alert("Some numbers are incorrect. They have been highlighted.");
    } else if (!isComplete) {
        alert("The puzzle is not yet complete. Please fill all cells.");
    } else {
        alert("Congratulations! You solved the Sudoku!");
    }
    return isComplete && allCellsValid;
}

function isValid(currentBoard, num, pos) { // Used by solveSudoku
    const [row, col] = pos;
    for (let x = 0; x < 9; x++) {
        if (currentBoard[row][x] === num && x !== col) return false;
    }
    for (let x = 0; x < 9; x++) {
        if (currentBoard[x][col] === num && x !== row) return false;
    }
    const boxX = Math.floor(col / 3);
    const boxY = Math.floor(row / 3);
    for (let i = boxY * 3; i < boxY * 3 + 3; i++) {
        for (let j = boxX * 3; j < boxX * 3 + 3; j++) {
            if (currentBoard[i][j] === num && (i !== row || j !== col)) return false;
        }
    }
    return true;
}

function findEmpty(currentBoard) {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (currentBoard[i][j] === 0) {
                return [i, j];
            }
        }
    }
    return null;
}

function solveSudoku(currentBoard) {
    const find = findEmpty(currentBoard);
    if (!find) return true;
    const [row, col] = find;
    let numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (let i = numbers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
    }
    for (let num of numbers) {
        if (isValid(currentBoard, num, [row, col])) {
            currentBoard[row][col] = num;
            if (solveSudoku(currentBoard)) return true;
            currentBoard[row][col] = 0;
        }
    }
    return false;
}

function generatePuzzle(difficulty = 'medium') {
    solution = Array(9).fill(null).map(() => Array(9).fill(0));
    solveSudoku(solution);
    currentPuzzle = solution.map(row => [...row]);
    let cellsToRemove = DIFFICULTIES[difficulty] || DIFFICULTIES.medium;
    console.log(`Generating puzzle with difficulty: ${difficulty}, removing ${cellsToRemove} cells.`);
    let removedCount = 0;
    let attempts = 0;
    while (removedCount < cellsToRemove && attempts < 1000) {
        const row = Math.floor(Math.random() * 9);
        const col = Math.floor(Math.random() * 9);
        if (currentPuzzle[row][col] !== 0) {
            currentPuzzle[row][col] = 0;
            removedCount++;
        }
        attempts++;
        if (removedCount >= 81) break;
    }
    if(attempts >= 1000) {
        console.warn("Reached max attempts for removing cells. Puzzle might not have desired difficulty.");
    }
    return { puzzle: currentPuzzle, solution: solution };
}
