import { useState, useEffect } from 'react';
import Hand from './components/Hand';
import { createDeck, calculateScore, drawCard } from './utils/deck';
import './App.css';

function App() {
  const [deck, setDeck] = useState([]);
  const [playerHands, setPlayerHands] = useState([]); // Tableau de mains [{cards: [], status: 'playing'/'bust'/'stand'/'doubled', bet: 1}]
  const [dealerHand, setDealerHand] = useState([]);
  const [gameState, setGameState] = useState('setup'); // setup, betting, playing, dealer-turn, ended
  const [message, setMessage] = useState('Choisissez le nombre de mains à jouer');
  const [currentHandIndex, setCurrentHandIndex] = useState(0); // Index de la main active
  const [dealerScore, setDealerScore] = useState(0);
  const [numHands, setNumHands] = useState(1);
  const [splitCount, setSplitCount] = useState(0); // Compteur de splits pour limiter
  const [balance, setBalance] = useState(1000); // Solde du joueur
  const [currentBet, setCurrentBet] = useState(10); // Mise actuelle
  const [initialBalance, setInitialBalance] = useState(1000); // Pour réinitialiser

  useEffect(() => {
    setDealerScore(calculateScore(dealerHand));
  }, [dealerHand]);

  // Vérifier si la main courante dépasse 21
  useEffect(() => {
    if (gameState === 'playing' && playerHands.length > 0 && currentHandIndex < playerHands.length) {
      const currentHand = playerHands[currentHandIndex];
      const score = calculateScore(currentHand.cards);
      
      if (score > 21 && currentHand.status === 'playing') {
        // Marquer la main comme bust et passer à la suivante
        const newHands = [...playerHands];
        newHands[currentHandIndex].status = 'bust';
        setPlayerHands(newHands);
        setMessage(`Main ${currentHandIndex + 1} : Perdu ! Vous avez dépassé 21.`);
        
        setTimeout(() => {
          moveToNextHand();
        }, 1500);
      } else if (score === 21 && currentHand.cards.length === 2 && currentHand.status === 'playing') {
        // Blackjack automatique
        const newHands = [...playerHands];
        newHands[currentHandIndex].status = 'stand';
        setPlayerHands(newHands);
        setMessage(`Main ${currentHandIndex + 1} : Blackjack !`);
        
        setTimeout(() => {
          moveToNextHand();
        }, 1500);
      }
    }
  }, [playerHands, currentHandIndex, gameState]);

  const startNewGame = () => {
    // Vérifier si le joueur a assez d'argent
    const totalBetNeeded = currentBet * numHands;
    if (balance < totalBetNeeded) {
      setMessage(`Solde insuffisant ! Il vous faut ${totalBetNeeded}€ pour jouer ${numHands} main(s) à ${currentBet}€.`);
      return;
    }

    // Déduire la mise du solde
    setBalance(balance - totalBetNeeded);

    const newDeck = createDeck();
    let currentDeck = newDeck;

    // Créer les mains du joueur
    const hands = [];
    for (let i = 0; i < numHands; i++) {
      const { card: card1, newDeck: deck1 } = drawCard(currentDeck);
      const { card: card2, newDeck: deck2 } = drawCard(deck1);
      currentDeck = deck2;
      hands.push({
        cards: [card1, card2],
        status: 'playing', // 'playing', 'stand', 'bust', 'doubled'
        bet: currentBet,
        canSplit: false,
        isFromSplit: false
      });
    }

    // Distribuer 2 cartes au dealer
    const { card: dealerCard1, newDeck: deck3 } = drawCard(currentDeck);
    const { card: dealerCard2, newDeck: deck4 } = drawCard(deck3);

    setDeck(deck4);
    setPlayerHands(hands);
    setDealerHand([dealerCard1, dealerCard2]);
    setCurrentHandIndex(0);
    setSplitCount(0);
    setGameState('playing');
    setMessage(numHands > 1 ? `Main 1/${numHands} : Voulez-vous tirer une carte ou rester ?` : 'Voulez-vous tirer une carte ou rester ?');
  };

  const moveToNextHand = () => {
    const nextIndex = currentHandIndex + 1;
    
    if (nextIndex < playerHands.length) {
      // Passer à la main suivante
      setCurrentHandIndex(nextIndex);
      if (playerHands[nextIndex].status === 'playing') {
        setMessage(`Main ${nextIndex + 1}/${playerHands.length} : Voulez-vous tirer une carte ou rester ?`);
      }
    } else {
      // Toutes les mains sont jouées, au tour du croupier
      setGameState('dealer-turn');
      revealDealerCards();
    }
  };

  const hit = () => {
    if (gameState !== 'playing' || currentHandIndex >= playerHands.length) return;
    if (playerHands[currentHandIndex].status !== 'playing') return;

    const { card, newDeck } = drawCard(deck);
    setDeck(newDeck);
    
    const newHands = [...playerHands];
    newHands[currentHandIndex].cards.push(card);
    setPlayerHands(newHands);
  };

  const stand = () => {
    if (gameState !== 'playing' || currentHandIndex >= playerHands.length) return;
    if (playerHands[currentHandIndex].status !== 'playing') return;

    const newHands = [...playerHands];
    newHands[currentHandIndex].status = 'stand';
    setPlayerHands(newHands);
    
    setTimeout(() => {
      moveToNextHand();
    }, 500);
  };

  const double = () => {
    if (gameState !== 'playing' || currentHandIndex >= playerHands.length) return;
    const currentHand = playerHands[currentHandIndex];
    if (currentHand.status !== 'playing' || currentHand.cards.length !== 2) return;

    // Vérifier si le joueur a assez d'argent pour doubler
    if (balance < currentHand.bet) {
      setMessage(`Solde insuffisant pour doubler ! Il vous faut ${currentHand.bet}€ supplémentaires.`);
      return;
    }

    // Déduire la mise supplémentaire du solde
    setBalance(balance - currentHand.bet);

    const { card, newDeck } = drawCard(deck);
    setDeck(newDeck);
    
    const newHands = [...playerHands];
    newHands[currentHandIndex].cards.push(card);
    newHands[currentHandIndex].bet *= 2;
    newHands[currentHandIndex].status = 'doubled';
    setPlayerHands(newHands);

    // Vérifier si la main dépasse 21
    const score = calculateScore(newHands[currentHandIndex].cards);
    if (score > 21) {
      newHands[currentHandIndex].status = 'bust';
      setPlayerHands(newHands);
      setMessage(`Main ${currentHandIndex + 1} : Perdu ! Vous avez dépassé 21 après le double.`);
    } else {
      setMessage(`Main ${currentHandIndex + 1} : Doublé ! Score: ${score}`);
    }
    
    setTimeout(() => {
      moveToNextHand();
    }, 1500);
  };

  const split = () => {
    if (gameState !== 'playing' || currentHandIndex >= playerHands.length) return;
    const currentHand = playerHands[currentHandIndex];
    if (currentHand.status !== 'playing' || currentHand.cards.length !== 2) return;

    // Vérifier si les deux cartes ont la même valeur
    const card1Value = getCardValue(currentHand.cards[0].value);
    const card2Value = getCardValue(currentHand.cards[1].value);
    
    if (card1Value !== card2Value) return;

    // Limiter le nombre de splits
    if (splitCount >= 3) {
      setMessage('Limite de splits atteinte !');
      return;
    }

    // Vérifier si le joueur a assez d'argent pour le split (mise supplémentaire)
    if (balance < currentHand.bet) {
      setMessage(`Solde insuffisant pour split ! Il vous faut ${currentHand.bet}€ supplémentaires.`);
      return;
    }

    // Déduire la mise supplémentaire du solde
    setBalance(balance - currentHand.bet);

    // Tirer deux nouvelles cartes
    const { card: newCard1, newDeck: deck1 } = drawCard(deck);
    const { card: newCard2, newDeck: deck2 } = drawCard(deck1);
    setDeck(deck2);

    const newHands = [...playerHands];
    
    // Première main : garder la première carte et ajouter une nouvelle
    const firstHand = {
      cards: [currentHand.cards[0], newCard1],
      status: 'playing',
      bet: currentHand.bet,
      canSplit: false,
      isFromSplit: true
    };
    
    // Deuxième main : garder la deuxième carte et ajouter une nouvelle
    const secondHand = {
      cards: [currentHand.cards[1], newCard2],
      status: 'playing',
      bet: currentHand.bet,
      canSplit: false,
      isFromSplit: true
    };
    
    // Remplacer la main actuelle et insérer la nouvelle main juste après
    newHands[currentHandIndex] = firstHand;
    newHands.splice(currentHandIndex + 1, 0, secondHand);
    
    setPlayerHands(newHands);
    setSplitCount(splitCount + 1);
    setMessage(`Main ${currentHandIndex + 1} : Split effectué ! Jouez la première main.`);
  };

  const getCardValue = (value) => {
    if (['J', 'Q', 'K'].includes(value)) return 10;
    if (value === 'A') return 11;
    return parseInt(value);
  };

  const canDouble = () => {
    if (currentHandIndex >= playerHands.length) return false;
    const currentHand = playerHands[currentHandIndex];
    // Vérifier si le joueur a assez d'argent pour doubler
    return currentHand.cards.length === 2 && currentHand.status === 'playing' && balance >= currentHand.bet;
  };

  const canSplitHand = () => {
    if (currentHandIndex >= playerHands.length) return false;
    const currentHand = playerHands[currentHandIndex];
    if (currentHand.cards.length !== 2 || currentHand.status !== 'playing') return false;
    
    const card1Value = getCardValue(currentHand.cards[0].value);
    const card2Value = getCardValue(currentHand.cards[1].value);
    
    // Vérifier aussi si le joueur a assez d'argent pour split
    return card1Value === card2Value && splitCount < 3 && balance >= currentHand.bet;
  };

  const revealDealerCards = () => {
    setMessage('Tour du croupier...');
    setTimeout(() => {
      playDealerTurn();
    }, 500);
  };

  const playDealerTurn = () => {
    let currentDealerHand = [...dealerHand];
    let currentDeck = [...deck];
    let currentScore = calculateScore(currentDealerHand);

    // Le croupier tire jusqu'à avoir au moins 17
    while (currentScore < 17) {
      const { card, newDeck } = drawCard(currentDeck);
      currentDealerHand.push(card);
      currentDeck = newDeck;
      currentScore = calculateScore(currentDealerHand);
    }

    setDealerHand(currentDealerHand);
    setDeck(currentDeck);

    // Déterminer le gagnant puis changer l'état
    setTimeout(() => {
      determineWinners(currentScore);
      setGameState('ended');
    }, 500);
  };

  const determineWinners = (dScore) => {
    let wins = 0;
    let losses = 0;
    let ties = 0;
    let totalBet = 0;
    let totalWinnings = 0;
    
    playerHands.forEach((hand) => {
      const pScore = calculateScore(hand.cards);
      totalBet += hand.bet;
      
      if (hand.status === 'bust') {
        losses++;
        // Pas de gains, la mise est déjà perdue
      } else if (dScore > 21) {
        wins++;
        totalWinnings += hand.bet * 2; // Récupère la mise + gains
      } else if (pScore > dScore) {
        wins++;
        totalWinnings += hand.bet * 2;
      } else if (pScore < dScore) {
        losses++;
        // Pas de gains
      } else {
        ties++;
        totalWinnings += hand.bet; // Récupère juste la mise
      }
    });
    
    // Ajouter les gains au solde
    setBalance(prevBalance => prevBalance + totalWinnings);
    
    const netGain = totalWinnings - totalBet;
    let resultMessage = '';
    if (playerHands.length === 1) {
      if (wins > 0) resultMessage = `Gagné ! +${netGain}€ (Solde: ${balance + totalWinnings}€)`;
      else if (losses > 0) resultMessage = `Perdu ! -${totalBet}€ (Solde: ${balance + totalWinnings}€)`;
      else resultMessage = `Égalité ! ±0€ (Solde: ${balance + totalWinnings}€)`;
    } else {
      resultMessage = `Résultats : ${wins} victoire(s), ${losses} défaite(s), ${ties} égalité(s) | ${netGain >= 0 ? '+' : ''}${netGain}€ (Solde: ${balance + totalWinnings}€)`;
    }
    
    setMessage(resultMessage);
  };

  const selectNumHands = (num) => {
    setNumHands(num);
  };

  const backToSetup = () => {
    setGameState('setup');
    setPlayerHands([]);
    setDealerHand([]);
    setMessage('Choisissez le nombre de mains à jouer');
  };

  const goToBetting = () => {
    setGameState('betting');
    setMessage(`Placez votre mise (Solde: ${balance}€)`);
  };

  const changeBet = (amount) => {
    const newBet = Math.max(5, Math.min(balance, currentBet + amount));
    setCurrentBet(newBet);
  };

  const setBetAmount = (amount) => {
    setCurrentBet(Math.min(amount, balance));
  };

  const resetGame = () => {
    setBalance(initialBalance);
    setCurrentBet(10);
    setGameState('setup');
    setPlayerHands([]);
    setDealerHand([]);
    setNumHands(1);
    setMessage('Choisissez le nombre de mains à jouer');
  };

  return (
    <div className="app">
      <div className="game-container">
        <h1>🎴 Blackjack 🎴</h1>

        <div className="balance-display">
          <div className="balance-info">
            <span className="balance-label">💰 Solde:</span>
            <span className="balance-amount">{balance}€</span>
          </div>
          {gameState !== 'setup' && gameState !== 'betting' && (
            <div className="bet-info">
              <span className="bet-label">🎲 Mise totale:</span>
              <span className="bet-amount">{playerHands.reduce((sum, hand) => sum + hand.bet, 0)}€</span>
            </div>
          )}
        </div>

        <div className="message-box">
          <p>{message}</p>
        </div>

        {dealerHand.length > 0 && (
          <Hand
            cards={dealerHand}
            score={dealerScore}
            isDealer={true}
            hideFirstCard={gameState === 'playing'}
            label="Croupier"
          />
        )}

        {playerHands.length > 0 && (
          <div className="player-hands">
            {playerHands.map((hand, index) => (
              <div 
                key={index} 
                className={`player-hand-wrapper ${index === currentHandIndex && gameState === 'playing' ? 'active' : ''} ${hand.status === 'bust' ? 'bust' : ''}`}
              >
                <Hand
                  cards={hand.cards}
                  score={calculateScore(hand.cards)}
                  isDealer={false}
                  hideFirstCard={false}
                  label={`Main ${index + 1}${hand.bet > 1 ? ` (${hand.bet}€)` : ''}`}
                />
                {hand.status === 'bust' && <div className="hand-status">❌ Bust</div>}
                {hand.status === 'stand' && gameState === 'playing' && <div className="hand-status">✓ Stand</div>}
                {hand.status === 'doubled' && gameState === 'playing' && <div className="hand-status">💰 Doublé</div>}
                {hand.isFromSplit && <div className="hand-badge split-badge">↔️ Split</div>}
                {index === currentHandIndex && gameState === 'playing' && hand.status === 'playing' && (
                  <div className="hand-status active-indicator">👉 En cours</div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="controls">
          {gameState === 'setup' && (
            <div className="setup-controls">
              <p className="setup-label">Nombre de mains :</p>
              <div className="hand-buttons">
                {[1, 2, 3, 4].map((num) => (
                  <button
                    key={num}
                    className={`btn btn-hand ${numHands === num ? 'selected' : ''}`}
                    onClick={() => selectNumHands(num)}
                  >
                    {num}
                  </button>
                ))}
              </div>
              <button className="btn btn-primary" onClick={goToBetting}>
                Continuer
              </button>
            </div>
          )}

          {gameState === 'betting' && (
            <div className="betting-controls">
              <p className="setup-label">Choisissez votre mise :</p>
              <div className="bet-display">
                <span className="bet-value">{currentBet}€</span>
                <span className="bet-subtitle">par main (Total: {currentBet * numHands}€)</span>
              </div>
              <div className="bet-buttons">
                <button className="btn btn-bet" onClick={() => changeBet(-10)}>-10€</button>
                <button className="btn btn-bet" onClick={() => changeBet(-5)}>-5€</button>
                <button className="btn btn-bet" onClick={() => changeBet(5)}>+5€</button>
                <button className="btn btn-bet" onClick={() => changeBet(10)}>+10€</button>
              </div>
              <div className="quick-bet-buttons">
                <button className="btn btn-quick-bet" onClick={() => setBetAmount(5)}>5€</button>
                <button className="btn btn-quick-bet" onClick={() => setBetAmount(10)}>10€</button>
                <button className="btn btn-quick-bet" onClick={() => setBetAmount(25)}>25€</button>
                <button className="btn btn-quick-bet" onClick={() => setBetAmount(50)}>50€</button>
                <button className="btn btn-quick-bet" onClick={() => setBetAmount(100)}>100€</button>
              </div>
              <div className="betting-action-buttons">
                <button 
                  className="btn btn-primary" 
                  onClick={startNewGame}
                  disabled={balance < currentBet * numHands}
                >
                  Démarrer la partie
                </button>
                <button className="btn btn-secondary" onClick={backToSetup}>
                  Retour
                </button>
              </div>
            </div>
          )}

          {gameState === 'playing' && (
            <>
              <button className="btn btn-success" onClick={hit}>
                Tirer
              </button>
              <button className="btn btn-warning" onClick={stand}>
                Rester
              </button>
              <button 
                className="btn btn-double" 
                onClick={double}
                disabled={!canDouble()}
              >
                Double
              </button>
              <button 
                className="btn btn-split" 
                onClick={split}
                disabled={!canSplitHand()}
              >
                Split
              </button>
            </>
          )}

          {gameState === 'ended' && (
            <>
              <button className="btn btn-primary" onClick={goToBetting}>
                Rejouer ({numHands} main{numHands > 1 ? 's' : ''})
              </button>
              <button className="btn btn-secondary" onClick={backToSetup}>
                Changer le nombre de mains
              </button>
              {balance === 0 && (
                <button className="btn btn-reset" onClick={resetGame}>
                  🔄 Réinitialiser le solde
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
