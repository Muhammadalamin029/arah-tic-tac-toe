import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Mark = 'X' | 'O';
type Cell = Mark | null;
type Mode = 'computer' | 'local';
type Difficulty = 'Easy' | 'Medium' | 'Hard';
type Result = 'X' | 'O' | 'Draw';

const EMPTY: Cell[] = Array(9).fill(null);
const WINS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function getWinner(board: Cell[]): Result | null {
  for (const [a, b, c] of WINS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a] as Mark;
    }
  }
  return board.every(Boolean) ? 'Draw' : null;
}

function winningMove(board: Cell[], mark: Mark): number | null {
  for (let i = 0; i < 9; i++) {
    if (board[i]) continue;
    const next = [...board];
    next[i] = mark;
    if (getWinner(next) === mark) return i;
  }
  return null;
}

function minimax(board: Cell[], player: Mark, depth: number): number {
  const result = getWinner(board);
  if (result === 'O') return 10 - depth;
  if (result === 'X') return depth - 10;
  if (result === 'Draw') return 0;

  const scores: number[] = [];
  for (let i = 0; i < 9; i++) {
    if (board[i]) continue;
    const next = [...board];
    next[i] = player;
    scores.push(minimax(next, player === 'O' ? 'X' : 'O', depth + 1));
  }
  return player === 'O' ? Math.max(...scores) : Math.min(...scores);
}

function computerMove(board: Cell[], difficulty: Difficulty): number {
  const available = board.map((cell, index) => cell ? -1 : index).filter(i => i >= 0);
  if (difficulty === 'Easy') return available[Math.floor(Math.random() * available.length)];

  const win = winningMove(board, 'O');
  if (win !== null) return win;
  const block = winningMove(board, 'X');
  if (block !== null) return block;
  if (difficulty === 'Medium') {
    if (!board[4]) return 4;
    return available[Math.floor(Math.random() * available.length)];
  }

  let bestScore = -Infinity;
  let bestMove = available[0];
  for (const move of available) {
    const next = [...board];
    next[move] = 'O';
    const score = minimax(next, 'X', 1);
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }
  return bestMove;
}

const LIGHT = {
  bg: '#F5F7F7', surface: '#FFFFFF', surfaceAlt: '#EAF1F0',
  text: '#172321', muted: '#71817E', line: '#DCE5E3',
  primary: '#0F766E', primarySoft: '#DDF3EF', x: '#0F766E', o: '#E18B45',
};
const DARK = {
  bg: '#101918', surface: '#1A2624', surfaceAlt: '#243431',
  text: '#F1F7F5', muted: '#9BAEAA', line: '#30413E',
  primary: '#43B8A8', primarySoft: '#203E39', x: '#55C6B5', o: '#F0A15E',
};

export default function App() {
  const systemScheme = useColorScheme();
  const [darkMode, setDarkMode] = useState(systemScheme === 'dark');
  const c = darkMode ? DARK : LIGHT;
  const styles = useMemo(() => makeStyles(c), [darkMode]);

  const [mode, setMode] = useState<Mode>('computer');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [board, setBoard] = useState<Cell[]>([...EMPTY]);
  const [turn, setTurn] = useState<Mark>('X');
  const [scores, setScores] = useState({ X: 0, O: 0, Draw: 0 });
  const [history, setHistory] = useState<string[]>([]);
  const [round, setRound] = useState(1);

  const result = getWinner(board);
  const isComputerTurn = mode === 'computer' && turn === 'O' && !result;
  const status = result
    ? result === 'Draw' ? "It's a draw!" : result === 'O' && mode === 'computer' ? 'Computer wins' : `${result} wins!`
    : isComputerTurn ? 'Computer is thinking…' : mode === 'computer' ? 'Your turn — you are X' : `Player ${turn === 'X' ? '1' : '2'}'s turn`;

  function finishRound(nextBoard: Cell[]) {
    const outcome = getWinner(nextBoard);
    setBoard(nextBoard);
    if (outcome) {
      setScores(prev => ({ ...prev, [outcome]: prev[outcome] + 1 }));
      const label = outcome === 'Draw' ? 'Draw' : `${outcome} won`;
      setHistory(prev => [`Game ${round} · ${label}`, ...prev].slice(0, 6));
    } else {
      setTurn('O');
    }
  }

  function play(index: number) {
    if (board[index] || result || isComputerTurn) return;
    const next = [...board];
    next[index] = turn;
    const outcome = getWinner(next);
    setBoard(next);
    if (outcome) {
      setScores(prev => ({ ...prev, [outcome]: prev[outcome] + 1 }));
      const label = outcome === 'Draw' ? 'Draw' : `${outcome} won`;
      setHistory(prev => [`Game ${round} · ${label}`, ...prev].slice(0, 6));
      return;
    }
    if (mode === 'local') {
      setTurn(turn === 'X' ? 'O' : 'X');
    } else {
      setTurn('O');
      const move = computerMove(next, difficulty);
      const afterComputer = [...next];
      afterComputer[move] = 'O';
      const computerResult = getWinner(afterComputer);
      setBoard(afterComputer);
      if (computerResult) {
        setScores(prev => ({ ...prev, [computerResult]: prev[computerResult] + 1 }));
        const label = computerResult === 'Draw' ? 'Draw' : `${computerResult} won`;
        setHistory(prev => [`Game ${round} · ${label}`, ...prev].slice(0, 6));
      } else {
        setTurn('X');
      }
    }
  }

  function newGame() {
    setBoard([...EMPTY]);
    setTurn('X');
    setRound(value => value + 1);
  }

  function resetScores() {
    Alert.alert('Reset scores?', 'This will clear the scoreboard and recent games.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: () => {
        setScores({ X: 0, O: 0, Draw: 0 });
        setHistory([]);
        setBoard([...EMPTY]);
        setTurn('X');
        setRound(1);
      }},
    ]);
  }

  function changeMode(nextMode: Mode) {
    setMode(nextMode);
    setBoard([...EMPTY]);
    setTurn('X');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle={darkMode ? 'light-content' : 'dark-content'} backgroundColor={c.bg} />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>ARAH GAMES</Text>
            <Text style={styles.title}>Tic Tac Toe</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Toggle appearance" onPress={() => setDarkMode(v => !v)} style={styles.themeButton}>
            <Text style={styles.themeIcon}>{darkMode ? '☀' : '☾'}</Text>
          </Pressable>
        </View>

        <View style={styles.modeSwitch}>
          <Pressable onPress={() => changeMode('computer')} style={[styles.modeOption, mode === 'computer' && styles.modeSelected]}>
            <Text style={[styles.modeText, mode === 'computer' && styles.modeTextSelected]}>Vs Computer</Text>
          </Pressable>
          <Pressable onPress={() => changeMode('local')} style={[styles.modeOption, mode === 'local' && styles.modeSelected]}>
            <Text style={[styles.modeText, mode === 'local' && styles.modeTextSelected]}>2 Players</Text>
          </Pressable>
        </View>

        {mode === 'computer' && (
          <View style={styles.difficultyRow}>
            <Text style={styles.mutedLabel}>DIFFICULTY</Text>
            <View style={styles.difficultyOptions}>
              {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map(level => (
                <Pressable key={level} onPress={() => { setDifficulty(level); setBoard([...EMPTY]); setTurn('X'); }} style={[styles.difficultyChip, difficulty === level && styles.difficultySelected]}>
                  <Text style={[styles.difficultyText, difficulty === level && styles.difficultyTextSelected]}>{level}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        <View style={styles.statusCard}>
          <View style={[styles.statusDot, { backgroundColor: result ? c.o : c.primary }]} />
          <Text style={styles.statusText}>{status}</Text>
          {result ? <Text style={styles.finishedTag}>FINISHED</Text> : <Text style={styles.roundText}>GAME {round}</Text>}
        </View>

        <View style={styles.board}>
          {board.map((cell, index) => (
            <Pressable
              key={index}
              accessibilityRole="button"
              accessibilityLabel={cell ? `Square ${index + 1}, ${cell}` : `Empty square ${index + 1}`}
              disabled={!!cell || !!result || isComputerTurn}
              onPress={() => play(index)}
              style={({ pressed }) => [styles.cell, pressed && !cell && !result && styles.cellPressed]}
            >
              {cell ? <Text style={[styles.mark, { color: cell === 'X' ? c.x : c.o }]}>{cell}</Text> : <Text style={styles.emptyMark}>·</Text>}
            </Pressable>
          ))}
        </View>

        <View style={styles.actions}>
          <Pressable onPress={newGame} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>{result ? 'Play Again' : 'New Game'}</Text>
          </Pressable>
          <Pressable onPress={() => { setBoard([...EMPTY]); setTurn('X'); }} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Restart</Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Scoreboard</Text>
          <Pressable onPress={resetScores}><Text style={styles.resetText}>Reset scores</Text></Pressable>
        </View>
        <View style={styles.scoreCard}>
          <View style={styles.scoreItem}>
            <Text style={[styles.scoreMark, { color: c.x }]}>X</Text>
            <Text style={styles.scoreNumber}>{scores.X}</Text>
            <Text style={styles.scoreCaption}>{mode === 'computer' ? 'YOU' : 'PLAYER 1'}</Text>
          </View>
          <View style={styles.scoreDivider} />
          <View style={styles.scoreItem}>
            <Text style={[styles.scoreMark, { color: c.o }]}>O</Text>
            <Text style={styles.scoreNumber}>{scores.O}</Text>
            <Text style={styles.scoreCaption}>{mode === 'computer' ? 'COMPUTER' : 'PLAYER 2'}</Text>
          </View>
          <View style={styles.scoreDivider} />
          <View style={styles.scoreItem}>
            <Text style={styles.drawIcon}>＝</Text>
            <Text style={styles.scoreNumber}>{scores.Draw}</Text>
            <Text style={styles.scoreCaption}>DRAWS</Text>
          </View>
        </View>

        {history.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, styles.historyTitle]}>Recent games</Text>
            <View style={styles.historyCard}>
              {history.map((item, index) => (
                <View key={item + index} style={styles.historyRow}>
                  <Text style={styles.historyText}>{item}</Text>
                  <Text style={styles.historyIndex}>#{history.length - index}</Text>
                </View>
              ))}
            </View>
          </>
        )}
        <Text style={styles.footer}>A little strategy goes a long way.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function makeStyles(c: typeof LIGHT) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.bg },
    container: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 32, maxWidth: 560, width: '100%', alignSelf: 'center' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
    eyebrow: { color: c.primary, fontSize: 10, fontWeight: '800', letterSpacing: 2.2, marginBottom: 5 },
    title: { color: c.text, fontSize: 29, fontWeight: '800', letterSpacing: -0.8 },
    themeButton: { width: 44, height: 44, borderRadius: 15, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' },
    themeIcon: { color: c.text, fontSize: 22 },
    modeSwitch: { flexDirection: 'row', backgroundColor: c.surfaceAlt, borderRadius: 14, padding: 4, marginBottom: 16 },
    modeOption: { flex: 1, paddingVertical: 11, alignItems: 'center', borderRadius: 11 },
    modeSelected: { backgroundColor: c.surface, elevation: 2 },
    modeText: { color: c.muted, fontSize: 13, fontWeight: '700' },
    modeTextSelected: { color: c.text },
    difficultyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
    mutedLabel: { color: c.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
    difficultyOptions: { flexDirection: 'row', gap: 6 },
    difficultyChip: { borderWidth: 1, borderColor: c.line, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 },
    difficultySelected: { backgroundColor: c.primarySoft, borderColor: c.primary },
    difficultyText: { color: c.muted, fontSize: 11, fontWeight: '700' },
    difficultyTextSelected: { color: c.primary },
    statusCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: c.surface, borderRadius: 14, paddingHorizontal: 15, paddingVertical: 14, marginBottom: 15, borderWidth: 1, borderColor: c.line },
    statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
    statusText: { color: c.text, fontSize: 13, fontWeight: '700', flex: 1 },
    roundText: { color: c.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
    finishedTag: { color: c.primary, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
    board: { aspectRatio: 1, backgroundColor: c.surfaceAlt, borderRadius: 22, padding: 7, flexDirection: 'row', flexWrap: 'wrap', gap: 7, overflow: 'hidden' },
    cell: { width: '31.8%', flexGrow: 1, flexBasis: '30%', aspectRatio: 1, backgroundColor: c.surface, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    cellPressed: { backgroundColor: c.primarySoft },
    mark: { fontSize: 58, fontWeight: '800', lineHeight: 68 },
    emptyMark: { color: c.line, fontSize: 42, fontWeight: '300' },
    actions: { flexDirection: 'row', gap: 10, marginTop: 16, marginBottom: 27 },
    primaryButton: { flex: 1, backgroundColor: c.primary, paddingVertical: 15, borderRadius: 14, alignItems: 'center' },
    primaryButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
    secondaryButton: { paddingHorizontal: 22, justifyContent: 'center', borderRadius: 14, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface },
    secondaryButtonText: { color: c.text, fontSize: 13, fontWeight: '700' },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    sectionTitle: { color: c.text, fontSize: 16, fontWeight: '800' },
    resetText: { color: c.primary, fontSize: 11, fontWeight: '700' },
    scoreCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, borderRadius: 17, paddingVertical: 16, marginBottom: 23 },
    scoreItem: { flex: 1, alignItems: 'center', gap: 3 },
    scoreMark: { fontSize: 19, fontWeight: '900' },
    drawIcon: { color: c.muted, fontSize: 19, fontWeight: '900' },
    scoreNumber: { color: c.text, fontSize: 24, fontWeight: '800' },
    scoreCaption: { color: c.muted, fontSize: 8, fontWeight: '800', letterSpacing: 0.8 },
    scoreDivider: { width: 1, height: 42, backgroundColor: c.line },
    historyTitle: { marginBottom: 11 },
    historyCard: { backgroundColor: c.surface, borderRadius: 15, borderWidth: 1, borderColor: c.line, paddingHorizontal: 14, marginBottom: 20 },
    historyRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.line },
    historyText: { color: c.text, fontSize: 12, fontWeight: '600' },
    historyIndex: { color: c.muted, fontSize: 10, fontWeight: '700' },
    footer: { textAlign: 'center', color: c.muted, fontSize: 10, marginTop: 7 },
  });
}
