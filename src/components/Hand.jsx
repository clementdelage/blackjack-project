import Card from './Card';
import './Hand.css';

const Hand = ({ cards, score, isDealer, hideFirstCard, label }) => {
  return (
    <div className="hand">
      <div className="hand-header">
        <h2>{label}</h2>
        {!hideFirstCard && <div className="score">Score: {score}</div>}
      </div>
      <div className="cards">
        {cards.map((card, index) => (
          <Card
            key={index}
            suit={card.suit}
            value={card.value}
            hidden={isDealer && hideFirstCard && index === 0}
          />
        ))}
      </div>
    </div>
  );
};

export default Hand;
