import { useEffect, useState } from 'react';
import {
  Activity, ArrowDownLeft, ArrowLeftRight, ArrowRight, ArrowUpRight,
  Eye, EyeOff, FileText, LayoutGrid, Plus, TrendingUp, Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  addTransaction, fmt, getSettings, getSummary, subscribeToTransactions,
} from '../data/store';
import TransactionModal from '../components/TransactionModal';
import { useAuth } from '../auth/auth-context';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

function buildChartData(transactions) {
  const monthly = {};
  transactions.forEach(transaction => {
    const month = transaction.date.slice(0, 7);
    if (!monthly[month]) monthly[month] = { month, income: 0, expense: 0 };
    if (transaction.type === 'income') monthly[month].income += transaction.amount;
    else monthly[month].expense += transaction.amount;
  });

  return Object.values(monthly).sort((a, b) => a.month.localeCompare(b.month)).slice(-6);
}

function formatMonth(month) {
  return new Date(`${month}-02T00:00:00`).toLocaleDateString('en-KE', { month: 'short', year: 'numeric' });
}

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' });
}

function QuickAction({ icon: Icon, label, detail, onClick, to, tone = 'rose' }) {
  const content = (
    <>
      <span className={`wallet-action-icon ${tone}`}><Icon size={20} strokeWidth={1.8} /></span>
      <span className="wallet-action-label">{label}</span>
      {detail && <span className="wallet-action-detail">{detail}</span>}
    </>
  );

  if (to) return <Link className="wallet-action" to={to}>{content}</Link>;
  return <button className="wallet-action" type="button" onClick={onClick}>{content}</button>;
}

export default function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [balanceVisible, setBalanceVisible] = useState(true);
  const settings = getSettings();
  const { canEdit, isViewer } = useAuth();

  useEffect(() => {
    const unsubscribe = subscribeToTransactions(data => {
      setTransactions(Array.isArray(data) ? data : []);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const summary = getSummary(transactions);
  const recent = transactions.slice(0, 5);
  const chartData = buildChartData(transactions);
  const latestMonth = chartData.at(-1);

  const handleAdd = async transaction => addTransaction(transaction);
  const balance = balanceVisible ? fmt(summary.balance, settings.currency) : '••••••••';

  if (loading) {
    return <div className="wallet-loading" role="status">Loading your club overview…</div>;
  }

  return (
    <div className="wallet-dashboard">
      <header className="wallet-page-header fade-up">
        <div className="wallet-brand-lockup">
          <div className="wallet-brand-icon"><Wallet size={19} /></div>
          <div>
            <p className="wallet-overline">CLUB FINANCE</p>
            <h1>{settings.clubName || 'ClubVault'}</h1>
          </div>
        </div>
        <div className="wallet-header-meta">
          {isViewer && <span className="wallet-viewer-pill">VIEW ONLY</span>}
          <span className="wallet-year-pill">FY {settings.fiscalYear}</span>
        </div>
      </header>

      <section className="wallet-hero fade-up-2" aria-label="Club balance">
        <div className="wallet-hero-glow" />
        <div className="wallet-balance-topline">
          <span className="wallet-overline">AVAILABLE BALANCE</span>
          <button
            className="wallet-visibility-button"
            type="button"
            onClick={() => setBalanceVisible(visible => !visible)}
            aria-label={balanceVisible ? 'Hide balance' : 'Show balance'}
          >
            {balanceVisible ? <Eye size={17} /> : <EyeOff size={17} />}
          </button>
        </div>
        <p className="wallet-balance-value">{balance}</p>
        <div className="wallet-balance-caption">
          <span><Activity size={13} /> {summary.count} recorded transactions</span>
          <span className="wallet-live-dot" /> Updated live
        </div>
        <div className="wallet-hero-footer">
          <div className="wallet-summary-pair">
            <span>Total income</span>
            <strong>{balanceVisible ? fmt(summary.income, settings.currency) : '••••••'}</strong>
          </div>
          <div className="wallet-summary-divider" />
          <div className="wallet-summary-pair">
            <span>Total expenses</span>
            <strong>{balanceVisible ? fmt(summary.expense, settings.currency) : '••••••'}</strong>
          </div>
        </div>
      </section>

      <section className="wallet-card-and-actions fade-up-3" aria-label="Account shortcuts">
        <div className="wallet-club-card">
          <div className="wallet-card-topline">
            <span className="wallet-card-logo"><Wallet size={17} /></span>
          <span className="wallet-card-chip">{settings.currency}</span>
          </div>
          <div className="wallet-card-name">{settings.clubName || 'ClubVault'} <span>CLUB ACCOUNT</span></div>
          <div className="wallet-card-footer">
            <span>Club finance overview</span>
            <strong>FY {settings.fiscalYear}</strong>
          </div>
          <div className="wallet-card-orb wallet-card-orb-one" />
          <div className="wallet-card-orb wallet-card-orb-two" />
        </div>

        <div className="wallet-actions-panel">
          <QuickAction
            icon={canEdit ? Plus : ArrowDownLeft}
            label={canEdit ? 'Add' : 'Income'}
            detail={canEdit ? 'Transaction' : 'Summary'}
            onClick={() => setModalOpen(true)}
            to={canEdit ? undefined : '/transactions'}
            tone="rose"
          />
          <QuickAction icon={ArrowLeftRight} label="Activity" detail="Records" to="/transactions" tone="plum" />
          <QuickAction icon={LayoutGrid} label="Insights" detail="Analytics" to="/analytics" tone="slate" />
          <QuickAction icon={FileText} label="Reports" detail="Export & print" to="/reports" tone="wine" />
        </div>
      </section>

      <section className="wallet-insight-banner fade-up-3">
        <div className="wallet-insight-icon"><TrendingUp size={19} /></div>
        <div className="wallet-insight-copy">
          <strong>{latestMonth ? `${formatMonth(latestMonth.month)} at a glance` : 'Your club, at a glance'}</strong>
          <span>{latestMonth
            ? `${fmt(latestMonth.income, settings.currency)} income · ${fmt(latestMonth.expense, settings.currency)} expenses`
            : 'Track income, expenses and club activity in one place.'}</span>
        </div>
        <Link to="/analytics" aria-label="View club analytics"><ArrowRight size={18} /></Link>
      </section>

      <section className="wallet-content-grid fade-up-4">
        <div className="wallet-panel wallet-transactions-panel">
          <div className="wallet-panel-heading">
            <div>
              <p className="wallet-overline">LATEST ACTIVITY</p>
              <h2>Transactions</h2>
            </div>
            <Link className="wallet-see-all" to="/transactions">See all <ArrowRight size={14} /></Link>
          </div>

          {recent.length === 0 ? (
            <div className="wallet-empty-state">
              <span className="wallet-empty-icon"><Wallet size={20} /></span>
              <strong>No transactions yet</strong>
              <span>Your club’s activity will appear here.</span>
              {canEdit && <button type="button" onClick={() => setModalOpen(true)}><Plus size={15} /> Add first transaction</button>}
            </div>
          ) : (
            <div className="wallet-transaction-list">
            {recent.map(transaction => {
                const income = transaction.type === 'income';
                const Icon = income ? ArrowDownLeft : ArrowUpRight;
                return (
                  <article className="wallet-transaction-row" key={transaction.id}>
                    <span className={`wallet-transaction-icon ${income ? 'income' : 'expense'}`}><Icon size={17} /></span>
                    <div className="wallet-transaction-description">
                      <strong>{transaction.description || transaction.category || 'Transaction'}</strong>
                    <span>{transaction.category} <i>·</i> {formatDate(transaction.date)}</span>
                    </div>
                    <div className="wallet-transaction-amount">
                      <strong className={income ? 'income' : 'expense'}>{income ? '+' : '−'}{fmt(transaction.amount, settings.currency)}</strong>
                      <span>{income ? 'Received' : 'Paid'}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <div className="wallet-panel wallet-chart-panel">
          <div className="wallet-panel-heading">
            <div>
              <p className="wallet-overline">CASH FLOW</p>
              <h2>Income & expenses</h2>
            </div>
            <span className="wallet-chart-range">6 months</span>
          </div>
          {chartData.length === 0 ? (
            <div className="wallet-chart-empty">Add transactions to see your club’s cash flow.</div>
          ) : (
            <ResponsiveContainer width="100%" height={230}>
              <AreaChart data={chartData} margin={{ top: 12, right: 6, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="walletIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff5272" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#ff5272" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="walletExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a56b85" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#a56b85" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tickFormatter={month => new Date(`${month}-02T00:00:00`).toLocaleDateString('en-KE', { month: 'short' })} tick={{ fill: '#8b8185', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8b8185', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={value => value.toLocaleString()} />
                <Tooltip
                  labelFormatter={formatMonth}
                  formatter={(value, name) => [fmt(value, settings.currency), name === 'income' ? 'Income' : 'Expenses']}
                  contentStyle={{ background: '#1b1518', border: '1px solid #38252d', borderRadius: 12, color: '#f8f3f4', fontSize: 12 }}
                  itemStyle={{ color: '#f8f3f4' }}
                  labelStyle={{ color: '#b5a5aa', paddingBottom: 4 }}
                />
                <Area type="monotone" dataKey="income" stroke="#ff5272" fill="url(#walletIncome)" strokeWidth={2.4} activeDot={{ r: 4, fill: '#ff5272', stroke: '#211318', strokeWidth: 2 }} />
                <Area type="monotone" dataKey="expense" stroke="#b67591" fill="url(#walletExpense)" strokeWidth={2} activeDot={{ r: 4, fill: '#b67591', stroke: '#211318', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
          <div className="wallet-chart-legend">
            <span><i className="income-dot" /> Income</span>
            <span><i className="expense-dot" /> Expenses</span>
          </div>
        </div>
      </section>

      {canEdit && <TransactionModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={handleAdd} />}
    </div>
  );
}
