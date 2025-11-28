const boardDiv = document.getElementById("board");

/* ===========================
   PIECE ENCODING
=========================== */
let king = 0;
let queen = 1;
let bishop = 2;
let knight = 3;
let rook = 4;
let pawn = 5;

let white = 8;
let black = 16;

/* ===========================
   FEN → INTERNAL BOARD MATRIX
=========================== */
const FEN_TO_CODE = {
    "p": black + pawn,
    "n": black + knight,
    "b": black + bishop,
    "r": black + rook,
    "q": black + queen,
    "k": black + king,

    "P": white + pawn,
    "N": white + knight,
    "B": white + bishop,
    "R": white + rook,
    "Q": white + queen,
    "K": white + king,
};

function fenToBoard(fen) {
    let rows = fen.split("/");
    let board = [];

    for (let r = 0; r < 8; r++) {
        let row = [];
        let fenRow = rows[r];

        for (let i = 0; i < fenRow.length; i++) {
            const ch = fenRow[i];

            if (!isNaN(ch)) {
                let empty = parseInt(ch);
                for (let e = 0; e < empty; e++) row.push(0);
            } else {
                row.push(FEN_TO_CODE[ch]);
            }
        }
        board.push(row);
    }

    return board;
}

/* ===========================
   CODE → IMAGE svG
=========================== */
const PIECE_IMAGES = {
    [white + king]: "wk.svg",
    [white + queen]: "wq.svg",
    [white + rook]: "wr.svg",
    [white + bishop]: "wb.svg",
    [white + knight]: "wn.svg",
    [white + pawn]: "wp.svg",

    [black + king]: "bk.svg",
    [black + queen]: "bq.svg",
    [black + rook]: "br.svg",
    [black + bishop]: "bb.svg",
    [black + knight]: "bn.svg",
    [black + pawn]: "bp.svg"
};

/* ===========================
   CREATE HTML BOARD
=========================== */
function createBoardHTML() {
    for (let rank = 0; rank < 8; rank++) {
        for (let file = 0; file < 8; file++) {
            const square = document.createElement("div");
            square.classList.add("square");

            if ((rank + file) % 2 === 0) square.classList.add("light");
            else square.classList.add("dark");

            boardDiv.appendChild(square);
        }
    }
}

/* ===========================
   RENDER FROM INTERNAL MATRIX
=========================== */
function renderBoardFromMatrix() {
    let idx = 0;

    for (let rank = 0; rank < 8; rank++) {
        for (let file = 0; file < 8; file++) {

            const square = boardDiv.children[idx];
            square.innerHTML = "";

            let piece = boardMatrix[rank][file];
            if (piece !== 0) {
                const img = document.createElement("img");
                img.classList.add("piece");
                img.src = `pieces/${PIECE_IMAGES[piece]}`;

                // Add drag listener
                img.draggable = false;
                img.addEventListener("mousedown", (e) => startDrag(e, rank, file));

                square.appendChild(img);
            }

            idx++;
        }
    }
}

/* ===========================
   DRAG AND DROP LOGIC
=========================== */
let dragging = false;
let dragImg = null;
let dragOffsetX = 0;
let dragOffsetY = 0;
let fromSquare = null;

function startDrag(e, rank, file) {
    dragging = true;
    dragImg = e.target;

    fromSquare = { rank, file };

    const rect = dragImg.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left;
    dragOffsetY = e.clientY - rect.top;

    // ensure fixed size during drag
    dragImg.style.width = "80px";
    dragImg.style.height = "80px";
    dragImg.style.objectFit = "contain";

    // move to fixed positioning now
    dragImg.style.position = "fixed";
    dragImg.style.zIndex = 1000;
    dragImg.style.pointerEvents = "none";

    // 🔥 FIX: Immediately move the piece to the cursor
    dragImg.style.left = (e.clientX - dragOffsetX) + "px";
    dragImg.style.top = (e.clientY - dragOffsetY) + "px";
}


document.addEventListener("mousemove", (e) => {
    if (!dragging || !dragImg) return;

    dragImg.style.left = e.clientX - dragOffsetX + "px";
    dragImg.style.top = e.clientY - dragOffsetY + "px";
});

document.addEventListener("mouseup", (e) => {
    if (!dragging) return;
    dragging = false;

    const hovered = document.elementsFromPoint(e.clientX, e.clientY);
    const square = hovered.find(el => el.classList && el.classList.contains("square"));

    if (square) {
        const index = Array.from(boardDiv.children).indexOf(square);
        const toRank = Math.floor(index / 8);
        const toFile = index % 8;

        movePiece(fromSquare, { rank: toRank, file: toFile });
    }

    dragImg.style.position = "absolute";
    dragImg.style.left = "0px";
    dragImg.style.top = "0px";
    dragImg.style.zIndex = 1;
    dragImg.style.pointerEvents = "auto";

    dragImg = null;
    fromSquare = null;
});

/* ===========================
   UPDATE INTERNAL BOARD
=========================== */
function movePiece(from, to) {
    let piece = boardMatrix[from.rank][from.file];

    boardMatrix[from.rank][from.file] = 0;
    boardMatrix[to.rank][to.file] = piece;

    renderBoardFromMatrix();
}

/* ===========================
   RUN
=========================== */
createBoardHTML();

const startFEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
let boardMatrix = fenToBoard(startFEN);

renderBoardFromMatrix();
