import React, { useEffect, useRef, useState } from 'react';

type Point = { x: number; y: number };

const GRID_SIZE = 20;
const SPEED = 100; // ms per tick

export function SnakeGame({ onScoreUpdate }: { onScoreUpdate: (score: number | ((prev: number) => number)) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [direction, setDirection] = useState<Point>({ x: 0, y: -1 });
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const lastProcessedDirection = useRef(direction);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection({ x: 0, y: -1 });
    setFood({ x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) });
    setGameOver(false);
    setIsPaused(false);
    onScoreUpdate(0);
    lastProcessedDirection.current = { x: 0, y: -1 };
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (gameOver) {
        if (e.key === 'Enter' || e.key === ' ') resetGame();
        return;
      }

      const currentDir = lastProcessedDirection.current;
      if (e.key === 'ArrowUp' && currentDir.y === 0) setDirection({ x: 0, y: -1 });
      else if (e.key === 'ArrowDown' && currentDir.y === 0) setDirection({ x: 0, y: 1 });
      else if (e.key === 'ArrowLeft' && currentDir.x === 0) setDirection({ x: -1, y: 0 });
      else if (e.key === 'ArrowRight' && currentDir.x === 0) setDirection({ x: 1, y: 0 });
      else if (e.key === ' ') setIsPaused(p => !p);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]);

  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = { x: head.x + direction.x, y: head.y + direction.y };

        lastProcessedDirection.current = direction;

        // Wall collision
        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
          setGameOver(true);
          return prevSnake;
        }

        // Self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          onScoreUpdate(prev => prev + 10);
          let newFood;
          while (true) {
            newFood = {
              x: Math.floor(Math.random() * GRID_SIZE),
              y: Math.floor(Math.random() * GRID_SIZE)
            };
            if (!newSnake.some(s => s.x === newFood.x && s.y === newFood.y)) {
              break;
            }
          }
          setFood(newFood);
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, SPEED);
    return () => clearInterval(intervalId);
  }, [direction, food, gameOver, isPaused, onScoreUpdate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Grid (Harsh lines)
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Draw Food (Magenta)
    ctx.fillStyle = '#FF00FF';
    ctx.fillRect(food.x * cellSize + 2, food.y * cellSize + 2, cellSize - 4, cellSize - 4);

    // Draw Snake (Cyan)
    snake.forEach((segment, index) => {
      if (index === 0) {
        ctx.fillStyle = '#FFFFFF'; // Head
      } else {
        ctx.fillStyle = '#00FFFF'; // Body
      }
      ctx.fillRect(segment.x * cellSize + 1, segment.y * cellSize + 1, cellSize - 2, cellSize - 2);
    });

    if (gameOver) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#FF00FF';
      ctx.font = '24px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SYS.FAILURE', canvas.width / 2, canvas.height / 2 - 10);
      ctx.font = '16px "VT323", monospace';
      ctx.fillStyle = '#00FFFF';
      ctx.fillText('AWAITING REBOOT [SPACE]', canvas.width / 2, canvas.height / 2 + 30);
    } else if (isPaused) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#00FFFF';
      ctx.font = '24px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('HALTED', canvas.width / 2, canvas.height / 2);
    }

  }, [snake, food, gameOver, isPaused]);

  return (
    <canvas
      ref={canvasRef}
      width={400}
      height={400}
      className="bg-black w-full h-auto aspect-square"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
