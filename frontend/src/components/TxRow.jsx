import { categoryIcon, money, shortDate } from '../utils/format';
import Icon from './Icon';

// One transaction: round gold icon, name + date, amount
export default function TxRow({ tx, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className="tx" type={onClick ? 'button' : undefined} onClick={onClick}>
      <span className={`coin-icon ${tx.type}`}>
        <Icon name={categoryIcon(tx.category)} />
      </span>
      <span className="tx-main">
        <strong>{tx.description || tx.category}</strong>
        <small>
          {tx.category}, {shortDate(tx.transaction_date)}
        </small>
      </span>
      <span className={`amount ${tx.type}`}>
        {tx.type === 'income' ? '+ ' : '− '}
        {money(tx.amount).replace('.00', '')}
      </span>
    </Tag>
  );
}
