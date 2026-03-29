export const initialItems = [
  { id: '1', name: 'Opening Stock', type: 'trading', side: 'dr', amount: 50000 },
  { id: '2', name: 'Purchases', type: 'trading', side: 'dr', amount: 150000 },
  { id: '3', name: 'Wages', type: 'trading', side: 'dr', amount: 20000 },
  { id: '4', name: 'Sales', type: 'trading', side: 'cr', amount: 300000 },
  { id: '5', name: 'Closing Stock', type: 'trading', side: 'cr', amount: 60000 },
  
  { id: '6', name: 'Salaries', type: 'pnl', side: 'dr', amount: 40000 },
  { id: '7', name: 'Rent Paid', type: 'pnl', side: 'dr', amount: 15000 },
  { id: '8', name: 'Insurance', type: 'pnl', side: 'dr', amount: 5000 },
  { id: '9', name: 'Commission Received', type: 'pnl', side: 'cr', amount: 10000 },
  
  { id: '10', name: 'Capital', type: 'bs', side: 'liab', amount: 200000 },
  { id: '11', name: 'Creditors', type: 'bs', side: 'liab', amount: 40000 },
  { id: '12', name: 'Cash', type: 'bs', side: 'asset', amount: 30000 },
  { id: '13', name: 'Bank Balance', type: 'bs', side: 'asset', amount: 120000 },
  { id: '14', name: 'Debtors', type: 'bs', side: 'asset', amount: 80000 },
  { id: '15', name: 'Machinery', type: 'bs', side: 'asset', amount: 100000 }
];

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};
