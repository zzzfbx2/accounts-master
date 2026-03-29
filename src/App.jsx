import { useState, useEffect } from 'react';
import './App.css';
import { initialItems, formatCurrency } from './data/items';

function App() {
  const [unplacedItems, setUnplacedItems] = useState([...initialItems].sort(() => Math.random() - 0.5));
  const [placedItems, setPlacedItems] = useState([]);
  const [feedback, setFeedback] = useState({ show: false, message: '', type: '' });
  const [score, setScore] = useState(0);

  // Totals
  const [totals, setTotals] = useState({
    tradingDr: 0, tradingCr: 0,
    pnlDr: 0, pnlCr: 0,
    bsLiab: 0, bsAsset: 0,
    grossProfit: 0,
    netProfit: 0
  });

  const showFeedback = (message, type) => {
    setFeedback({ show: true, message, type });
    setTimeout(() => setFeedback({ show: false, message: '', type: '' }), 3000);
  };

  const calculateTotals = (currentPlacedItems) => {
    let tDr = 0, tCr = 0, pDr = 0, pCr = 0, bLiab = 0, bAsset = 0;
    
    currentPlacedItems.forEach(item => {
      if(item.type === 'trading') {
        if(item.side === 'dr') tDr += item.amount;
        if(item.side === 'cr') tCr += item.amount;
      } else if(item.type === 'pnl') {
        if(item.side === 'dr') pDr += item.amount;
        if(item.side === 'cr') pCr += item.amount;
      } else if(item.type === 'bs') {
        if(item.side === 'liab') bLiab += item.amount;
        if(item.side === 'asset') bAsset += item.amount;
      }
    });

    const gp = tCr - tDr;
    if (gp > 0) pCr += gp; // Transfer GP to PNL Cr
    if (gp < 0) pDr += Math.abs(gp); // Gross Loss

    const np = pCr - pDr;
    if (np > 0) bLiab += np; // Add NP to Capital (Liability side)
    if (np < 0) bLiab -= Math.abs(np); // Subtract NL from Capital

    setTotals({
      tradingDr: tDr, tradingCr: tCr,
      pnlDr: pDr, pnlCr: pCr,
      bsLiab: bLiab, bsAsset: bAsset,
      grossProfit: gp, netProfit: np
    });
  };

  const handleDragStart = (e, item) => {
    e.dataTransfer.setData('itemId', item.id);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetType, targetSide) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData('itemId');
    const draggedItem = unplacedItems.find(item => item.id === itemId);
    
    if (!draggedItem) return;

    if (draggedItem.type === targetType && draggedItem.side === targetSide) {
      // Correct!
      setScore(s => s + 10);
      showFeedback(`Correct! ${draggedItem.name} goes here.`, 'success');
      
      const newPlaced = [...placedItems, { ...draggedItem }];
      setPlacedItems(newPlaced);
      setUnplacedItems(unplacedItems.filter(i => i.id !== itemId));
      
      calculateTotals(newPlaced);
    } else {
      // Incorrect!
      showFeedback(`Oops! ${draggedItem.name} does not belong there.`, 'error');
    }
  };

  const renderDraggableItem = (item) => (
    <div 
      key={item.id} 
      className="draggable-item glass-panel-hover"
      draggable
      onDragStart={(e) => handleDragStart(e, item)}
    >
      <span className="item-name">{item.name}</span>
      <span className="item-amount">{formatCurrency(item.amount)}</span>
    </div>
  );

  const renderZone = (type, side, label) => {
    const zoneItems = placedItems.filter(i => i.type === type && i.side === side);
    
    return (
      <div className={`column ${side === 'dr' || side === 'liab' ? 'column-dr' : 'column-cr'}`}>
        <h4 className="column-title">{label}</h4>
        <div 
          className="drop-zone"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, type, side)}
        >
          {zoneItems.map(item => (
            <div key={`placed-${item.id}`} className="placed-item correct">
              <span>{item.name}</span>
              <span className="item-amount">{formatCurrency(item.amount)}</span>
            </div>
          ))}
          
          {/* Dynamic entries like Gross Profit, Net Profit */}
          {type === 'trading' && side === 'dr' && totals.grossProfit > 0 && (
             <div className="placed-item" style={{background: 'rgba(59, 130, 246, 0.2)'}}>
               <span>To Gross Profit c/d</span>
               <span className="item-amount">{formatCurrency(totals.grossProfit)}</span>
             </div>
          )}
          {type === 'trading' && side === 'cr' && totals.grossProfit < 0 && (
             <div className="placed-item" style={{background: 'rgba(239, 68, 68, 0.2)'}}>
               <span>By Gross Loss c/d</span>
               <span className="item-amount">{formatCurrency(Math.abs(totals.grossProfit))}</span>
             </div>
          )}

          {type === 'pnl' && side === 'cr' && totals.grossProfit > 0 && (
             <div className="placed-item" style={{background: 'rgba(59, 130, 246, 0.2)'}}>
               <span>By Gross Profit b/d</span>
               <span className="item-amount">{formatCurrency(totals.grossProfit)}</span>
             </div>
          )}
          
          {type === 'pnl' && side === 'dr' && totals.netProfit > 0 && (
             <div className="placed-item" style={{background: 'rgba(16, 185, 129, 0.2)'}}>
               <span>To Net Profit (transferred to Capital)</span>
               <span className="item-amount">{formatCurrency(totals.netProfit)}</span>
             </div>
          )}

          {type === 'bs' && side === 'liab' && totals.netProfit !== 0 && (
             <div className="placed-item" style={{background: totals.netProfit > 0 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}}>
               <span>{totals.netProfit > 0 ? '+ Net Profit' : '- Net Loss'}</span>
               <span className="item-amount">{formatCurrency(Math.abs(totals.netProfit))}</span>
             </div>
          )}

        </div>
      </div>
    );
  };

  return (
    <div className="app-container">
      <header className="animate-fade-in">
        <h1 className="title-glow">AccountsMaster</h1>
        <p>Drag and drop ledger items to their correct accounts. Current Score: <strong className="text-success">{score}</strong></p>
      </header>

      <main className="game-board">
        {/* Sidebar */}
        <aside className="ledger-sidebar glass-panel animate-slide-up">
          <h3>Ledger Balances</h3>
          {unplacedItems.length === 0 ? (
            <div className="text-success text-center" style={{padding: '2rem'}}>
              🎉 All items placed! Check Balance Sheet!
            </div>
          ) : (
            unplacedItems.map(renderDraggableItem)
          )}
        </aside>

        {/* Action Area */}
        <section className="statements-area">
          
          {/* Trading A/c */}
          <div className="statement glass-panel animate-pop-in" style={{animationDelay: '0.1s'}}>
            <h2 className="statement-title">Trading Account</h2>
            <div className="accounts-grid">
              {renderZone('trading', 'dr', 'Particulars (Dr)')}
              {renderZone('trading', 'cr', 'Particulars (Cr)')}
            </div>
            <div className="totals-row">
              <div className="total-cell total-cell-dr">
                <span>Total</span>
                <span className="item-amount">{formatCurrency(totals.tradingDr + (totals.grossProfit > 0 ? totals.grossProfit : 0))}</span>
              </div>
              <div className="total-cell">
                <span>Total</span>
                <span className="item-amount">{formatCurrency(totals.tradingCr + (totals.grossProfit < 0 ? Math.abs(totals.grossProfit) : 0))}</span>
              </div>
            </div>
          </div>

          {/* PNL A/c */}
          <div className="statement glass-panel animate-pop-in" style={{animationDelay: '0.2s'}}>
            <h2 className="statement-title">Profit & Loss Account</h2>
            <div className="accounts-grid">
              {renderZone('pnl', 'dr', 'Particulars (Dr)')}
              {renderZone('pnl', 'cr', 'Particulars (Cr)')}
            </div>
            <div className="totals-row">
              <div className="total-cell total-cell-dr">
                <span>Total</span>
                <span className="item-amount">{formatCurrency(totals.pnlDr + (totals.netProfit > 0 ? totals.netProfit : 0))}</span>
              </div>
              <div className="total-cell">
                <span>Total</span>
                <span className="item-amount">{formatCurrency(totals.pnlCr + (totals.netProfit < 0 ? Math.abs(totals.netProfit) : 0))}</span>
              </div>
            </div>
          </div>

          {/* Balance Sheet */}
          <div className="statement glass-panel animate-pop-in" style={{animationDelay: '0.3s'}}>
             <h2 className="statement-title">Balance Sheet</h2>
             <div className="accounts-grid">
              {renderZone('bs', 'liab', 'Liabilities')}
              {renderZone('bs', 'asset', 'Assets')}
            </div>
            <div className="totals-row">
              <div className="total-cell total-cell-dr">
                <span>Total</span>
                <span className={`item-amount ${unplacedItems.length === 0 && totals.bsLiab === totals.bsAsset ? 'text-success' : ''}`}>{formatCurrency(totals.bsLiab)}</span>
              </div>
              <div className="total-cell">
                <span>Total</span>
                <span className={`item-amount ${unplacedItems.length === 0 && totals.bsLiab === totals.bsAsset ? 'text-success' : ''}`}>{formatCurrency(totals.bsAsset)}</span>
              </div>
            </div>
          </div>

        </section>
      </main>

      {/* Feedback Toast */}
      {feedback.show && (
        <div className={`feedback-toast animate-slide-up feedback-${feedback.type}`}>
          {feedback.message}
        </div>
      )}
    </div>
  );
}

export default App;
