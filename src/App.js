import React from "react"
import './style.css';
import Die from './die';
import confetti from 'canvas-confetti';



export default function App() {

  const [dice, setDice] = React.useState(allNewDice())
  const [tenzies, setTenzies] = React.useState(false)
  const [rolls, setRolls] = React.useState(0)
  const [elapsedTime, setElapsedTime] = React.useState(0)
  const [timerActive, setTimerActive] = React.useState(false)
  const [bestRolls, setBestRolls] = React.useState(
    () => JSON.parse(localStorage.getItem("bestRolls")) || null
  )
  const [bestTime, setBestTime] = React.useState(
    () => JSON.parse(localStorage.getItem("bestTime")) || null
  )

  // Start the timer on the first roll or dice click
  function startTimer() {
    if (!timerActive && !tenzies) {
      setTimerActive(true)
    }
  }

  // Stopwatch effect
  React.useEffect(() => {
    let intervalId;
    if (timerActive && !tenzies) {
      const startTime = Date.now();
      intervalId = setInterval(() => {
        setElapsedTime((Date.now() - startTime) / 1000);
      }, 50);
    }
    return () => clearInterval(intervalId);
  }, [timerActive, tenzies]);

  // Win condition detection
  React.useEffect(() => {
    const allHeld = dice.every(die => die.isHeld)
    const firstValue = dice[0].value
    const allSameValue = dice.every(die => die.value === firstValue)
    if (allHeld && allSameValue) {
      setTenzies(true)
      setTimerActive(false)
      confetti()
    }
  }, [dice])

  // Save/Update Best Stats
  React.useEffect(() => {
    if (tenzies) {
      const currentBestRolls = localStorage.getItem("bestRolls")
      const currentBestTime = localStorage.getItem("bestTime")

      if (!currentBestRolls || rolls < Number(currentBestRolls)) {
        localStorage.setItem("bestRolls", JSON.stringify(rolls))
        setBestRolls(rolls)
      }

      if (!currentBestTime || elapsedTime < Number(currentBestTime)) {
        localStorage.setItem("bestTime", JSON.stringify(elapsedTime))
        setBestTime(elapsedTime)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenzies])

  function allNewDice() {
    const newDice = []
    for (let i = 0; i < 10; i++) {
      newDice.push({
        value: Math.ceil(Math.random() * 6),
        isHeld: false,
        id: crypto.randomUUID()
      })
    }
    return newDice;
  }

  function rollDice() {
    if (!tenzies) {
      startTimer()
      setRolls(prevRolls => prevRolls + 1)
      setDice(oldDice => oldDice.map(die => {
        return die.isHeld ? die : { ...die, value: Math.ceil(Math.random() * 6) }
      }))
    } else {
      setTenzies(false)
      setRolls(0)
      setElapsedTime(0)
      setTimerActive(false)
      setDice(allNewDice())
    }
  }

  function holdDice(id) {
    if (!tenzies) {
      startTimer()
      setDice(oldDice => oldDice.map(die => {
        return die.id === id ? { ...die, isHeld: !die.isHeld } : die;
      }))
    }
  }

  const diceElements = dice.map(die => (
    <Die 
      key={die.id} 
      value={die.value} 
      isHeld={die.isHeld} 
      holdDice={() => holdDice(die.id)} 
    />
  ))

  return (
    <main className="App">
      <h1 className="title">TENZIES</h1>
      <p className="instruction">Roll until all dice are the same. Click each die to freeze it at its current value between rolls.</p>
      
      <div className="stats-container">
        <div className="stat-box">
          <span className="stat-label">Rolls</span>
          <span className="stat-value">{rolls}</span>
        </div>
        <div className="stat-box">
          <span className="stat-label">Time</span>
          <span className="stat-value">{elapsedTime.toFixed(1)}s</span>
        </div>
      </div>

      <div className="dice-container">
        {diceElements}
      </div>
      
      <button className="roll-dice" onClick={rollDice}>
        {tenzies ? "New Game" : "Roll"}
      </button>

      <div className="best-stats-container">
        {bestRolls !== null && (
          <div className="best-stat">
            🏆 Best Rolls: <span>{bestRolls}</span>
          </div>
        )}
        {bestTime !== null && (
          <div className="best-stat">
            ⚡ Best Time: <span>{bestTime.toFixed(1)}s</span>
          </div>
        )}
      </div>
    </main>
  );
}


