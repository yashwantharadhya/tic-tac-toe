import { test, expect, Page } from '@playwright/test';
import path from 'node:path';
import { pathToFileURL } from 'node:url';


const CELL = '.box';
const MESSAGE ='#message';
const RESET = '#reset';
const NEWGAME = '#new-button';

const winningLines: number[][] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],            // diagonals
];


async function play(page: Page, moves: number[]): Promise<void> {
  for (const i of moves) {
    await page.locator(CELL).nth(i).click();
  }
}

test.beforeEach(async ({ page }) => {
    const gamePath = path.join(process.cwd(), 'index.html');
     await page.goto(pathToFileURL(gamePath).href);
});

test.describe('Board', () => {
  test('message is hidden at the start', async ({ page }) => {
    await expect(page.locator('.message-container')).toBeHidden();
  });

  test('has 9 empty cells', async ({ page }) => {
    const cells = page.locator(CELL);
    await expect(cells).toHaveCount(9);
    for (let i = 0; i < 9; i++) {
      await expect(cells.nth(i)).toHaveText('');
    }
  });
  test('reset button is visible', async ({ page }) => {
    await expect(page.locator(RESET)).toBeVisible();
  });
});


test.describe('Moves', () => {
  test('X and O play alternately', async ({ page }) => {
    await play(page, [0, 1, 2]);
    const cells = page.locator(CELL);
    await expect(cells.nth(0)).toHaveText('X');
    await expect(cells.nth(1)).toHaveText('O');
    await expect(cells.nth(2)).toHaveText('X');
  });

 test('filled cell cannot be overwritten', async ({ page }) => {
  const cell = page.locator(CELL).nth(0);
  await cell.click();
  await expect(cell).toHaveText('X');
  await expect(cell).toBeDisabled();
});

  test('turn does not switch after clicking a filled cell', async ({ page }) => {
    await page.locator(CELL).nth(0).click();
    await expect(page.locator(CELL).nth(0)).toBeDisabled();

    await page.locator(CELL).nth(1).click();
    await expect(page.locator(CELL).nth(1)).toHaveText('O');
  });
});


test.describe('Winning', () => {
  for (const line of winningLines) {
    test(`X wins with cells ${line.join('-')}`, async ({ page }) => {
      const others = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => !line.includes(i));
      await play(page, [line[0], others[0], line[1], others[1], line[2]]);
      await expect(page.locator(MESSAGE)).toHaveText('Congratulations ,Winner is X');
    });
  }

  test('O can win', async ({ page }) => {
    // X: 0,1,5  O: 3,4,5 is blocked, so use X: 0,1,8 and O: 3,4,5
    await play(page, [0, 3, 1, 4, 8, 5]);
    await expect(page.locator(MESSAGE)).toHaveText('Congratulations ,Winner is O');
  });

  test('no moves allowed after a win', async ({ page }) => {
    await play(page, [0, 3, 1, 4, 2]); // X wins on top row
    await page.locator(CELL).nth(8).click({ force: true });
    await expect(page.locator(CELL).nth(8)).toHaveText('');
  });
});

test.describe('Draw', () => {
  test('full board with no winner shows draw', async ({ page }) => {
    await play(page, [0, 1, 2, 4, 3, 5, 7, 6, 8]);
    await expect(page.locator(MESSAGE)).toHaveText('Game is a draw!');

    const cells = page.locator(CELL);
    for (let i = 0; i < 9; i++) {
      await expect(cells.nth(i)).toBeDisabled();
    }
  });

  test('win on the 9th move is a win, not a draw', async ({ page }) => {
    // X: 0,1,4,5,8 wins on the diagonal at move 9. O: 2,3,6,7
    await play(page, [0, 2, 1, 3, 5, 6, 4, 7, 8]);
    await expect(page.locator(MESSAGE)).toContainText('X');
    await expect(page.locator(MESSAGE)).not.toContainText(/draw/i);
  });
});

test.describe('Reset', () => {
  test('New Game clears the board and hides the message after a win', async ({ page }) => {
    await play(page, [0, 3, 1, 4, 2]);
    await expect(page.locator(NEWGAME)).toBeVisible();

    await page.locator(NEWGAME).click();

    const cells = page.locator(CELL);
    await expect(cells).toHaveCount(9);
    for (let i = 0; i < 9; i++) {
      await expect(cells.nth(i)).toHaveText('');
      await expect(cells.nth(i)).toBeEnabled();
    }
    await expect(page.locator('.message-container')).toBeHidden();
  });

  test('clears the board', async ({ page }) => {
    await play(page, [0, 1]);
    await page.locator(RESET).click();
    const cells = page.locator(CELL);
    await expect(cells.nth(0)).toHaveText('');
    await expect(cells.nth(1)).toHaveText('');
  });

  test('allows a new game after a win, starting with X', async ({ page }) => {
    await play(page, [0, 3, 1, 4, 2]); // X wins
    await page.locator(RESET).click();
    await play(page, [4]);
    await expect(page.locator(CELL).nth(4)).toHaveText('X');
  });
});