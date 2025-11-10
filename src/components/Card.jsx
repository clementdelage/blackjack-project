import './Card.css';

const Card = ({ suit, value, hidden }) => {
  const suitSymbols = {
    hearts: '♥',
    diamonds: '♦',
    clubs: '♣',
    spades: '♠'
  };

  const suitColors = {
    hearts: 'red',
    diamonds: 'red',
    clubs: 'black',
    spades: 'black'
  };

  if (hidden) {
    return (
      <div className="card card-hidden">
        <div className="card-back">🂠</div>
      </div>
    );
  }

  return (
    <div className={`card card-${suitColors[suit]}`}>
      <div className="card-corner top-left">
        <div className="card-value">{value}</div>
        <div className="card-suit">{suitSymbols[suit]}</div>
      </div>
      <div className="card-center">
        {suitSymbols[suit]}
      </div>
      <div className="card-corner bottom-right">
        <div className="card-value">{value}</div>
        <div className="card-suit">{suitSymbols[suit]}</div>
      </div>
    </div>
  );
};

export default Card;
