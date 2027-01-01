import React, { useState } from 'react';
import { SubnetResult } from './SubnetResult';
import { calculateSubnetsBySubnetCount, calculateSubnetsByHostCount } from './calculateSubnets';

const colorsLight = [
	{ bg: '#FFF5F5', accent: '#FF8A80' },
	{ bg: '#F6FFF6', accent: '#80E27E' },
	{ bg: '#F3FBFF', accent: '#64B5F6' },
	{ bg: '#FFFBF1', accent: '#FFB74D' },
	{ bg: '#F9F4FF', accent: '#CE93D8' },
];

const colorsDark = [
	{ bg: '#2b2f33', accent: '#ff8a80' },
	{ bg: '#26322a', accent: '#7ed57a' },
	{ bg: '#24303a', accent: '#69aef8' },
	{ bg: '#3a2e22', accent: '#ffb86b' },
	{ bg: '#332938', accent: '#b78ed1' },
];

const getStyles = (darkMode: boolean): { [k: string]: React.CSSProperties } => {
	const bgPage = darkMode ? 'linear-gradient(180deg,#0b1114 0%, #071018 100%)' : 'linear-gradient(180deg,#FBFDFF 0%, #FFFDF6 100%)';
	return {
		page: {
			fontFamily: "'Inter', 'Noto Sans KR', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
			padding: 24,
			display: 'flex',
			justifyContent: 'center',
			background: bgPage,
			minHeight: '100vh',
			boxSizing: 'border-box',
		},
		card: {
			width: '100%',
			maxWidth: 920,
			background: darkMode ? '#0f1620cc' : '#ffffffcc',
			backdropFilter: 'blur(4px)',
			borderRadius: 16,
			padding: 20,
			boxShadow: darkMode ? '0 6px 30px rgba(0,0,0,0.6)' : '0 6px 30px rgba(18, 38, 63, 0.08)',
		},
		header: {
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'space-between',
			marginBottom: 16,
		},
		title: {
			fontSize: 20,
			fontWeight: 700,
			color: darkMode ? '#e6f7ff' : '#123048',
		},
		formRow: { display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 12, alignItems: 'center' },
		input: {
			padding: '12px 14px',
			borderRadius: 10,
			border: `1px solid ${darkMode ? '#20313a' : '#E6EEF3'}`,
			background: darkMode ? '#081116' : 'transparent',
			color: darkMode ? '#e6f7ff' : '#123048',
			fontSize: 14,
			minWidth: 220,
			outline: 'none',
			boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03)',
		},
		radioGroup: { display: 'flex', gap: 8, alignItems: 'center' },
		radioLabel: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 14, color: darkMode ? '#d7eef9' : '#123048' },
		button: {
			padding: '10px 16px',
			borderRadius: 12,
			border: 'none',
			color: 'white',
			background: darkMode ? 'linear-gradient(90deg,#6a6bff,#8fc1ff)' : 'linear-gradient(90deg,#FF9A90,#FFCA90)',
			fontWeight: 600,
			cursor: 'pointer',
			boxShadow: darkMode ? '0 6px 18px rgba(30,40,60,0.6)' : '0 6px 18px rgba(255,160,100,0.18)',
		},
		results: { marginTop: 18 },
		resultList: { display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 },
		resultItem: {
			padding: '8px 12px',
			borderRadius: 10,
			border: `1px solid ${darkMode ? '#20313a' : '#E6EEF3'}`,
			background: darkMode ? '#0b1418' : 'transparent',
			color: darkMode ? '#e6f7ff' : '#0b2b36',
			fontSize: 14,
		},
		// 새로 추가된 내부 레이아웃 스타일
		resultLine: { display: 'flex', alignItems: 'center', gap: 12, width: '100%' },
		indexBadge: {
			minWidth: 36,
			height: 28,
			borderRadius: 8,
			display: 'inline-flex',
			alignItems: 'center',
			justifyContent: 'center',
			fontWeight: 700,
			fontSize: 13,
			color: '#fff',
			background: darkMode ? '#33404a' : '#2b7a78',
		},
		networkPart: { flex: '0 0 auto', fontWeight: 700, color: darkMode ? '#e6f7ff' : '#0b2b36' },
		detailParts: { display: 'flex', gap: 8, marginLeft: 'auto', alignItems: 'center' },
		pill: {
			padding: '6px 8px',
			borderRadius: 999,
			fontSize: 12,
			color: '#fff',
		},
		maskPill: {
			background: darkMode ? '#576b7a' : '#6c8bff',
		},
		rangePill: {
			background: darkMode ? '#4b5b3a' : '#8bc34a',
		},
		badge: { padding: '6px 10px', borderRadius: 999, color: '#fff', fontWeight: 700, fontSize: 13 },
		infoRow: { fontSize: 13, color: darkMode ? '#d7eef9' : '#123048', marginBottom: 6 },
		small: { fontSize: 12, color: darkMode ? '#a8c7d3' : '#3a5a66' },
		toggleBtn: {
			padding: '6px 10px',
			borderRadius: 999,
			background: darkMode ? '#1f2b33' : '#f1f6f8',
			color: darkMode ? '#e6f7ff' : '#123048',
			border: '1px solid rgba(0,0,0,0.06)',
			cursor: 'pointer',
			fontSize: 13,
		},
		plainTextBox: {
			width: '100%',
			/* 화면에 알맞게 큰 박스로 표시:
			   최대 화면 높이의 일부를 차지하도록 하고 최소 높이도 충분히 확보 */
			height: 'min(60vh, 420px)',
			minHeight: 240,
			maxHeight: '70vh',
			marginTop: 12,
			padding: 16,
			borderRadius: 12,
			border: `1px solid ${darkMode ? '#20313a' : '#E6EEF3'}`,
			background: darkMode ? '#071116' : '#fff',
			color: darkMode ? '#e6f7ff' : '#123048',
			fontFamily: 'monospace, ui-monospace, "Noto Sans KR", system-ui',
			fontSize: 13,
			resize: 'vertical' as const,
			overflow: 'auto' as const,
			boxSizing: 'border-box' as const,
		},
	};
};

const SubnetCalculator: React.FC = () => {
	const [networkAddressWithPrefix, setNetworkAddressWithPrefix] = useState<string>('');
	const [desiredSubnets, setDesiredSubnets] = useState<number>(0);
	const [desiredHosts, setDesiredHosts] = useState('');
	const [hostError, setHostError] = useState('');
	const [subnets, setSubnets] = useState<SubnetResult[]>([]);
	const [calculationType, setCalculationType] = useState<'subnetCount' | 'hostCount'>('subnetCount');
	const [darkMode, setDarkMode] = useState<boolean>(true);

	// 추가: 평문 뷰 토글 상태
	const [plainTextView, setPlainTextView] = useState<boolean>(false);

	const calculate = () => {
		setHostError('');
		const parts = networkAddressWithPrefix.split('/');
		const networkAddress = parts[0] || '';
		const prefix = parts[1] || '';
		if (calculationType === 'subnetCount') {
			setSubnets(calculateSubnetsBySubnetCount(networkAddress.trim(), prefix.trim(), desiredSubnets));
		} else {
			try {
				if (parts.length !== 2) throw new RangeError('주소/접두사 형식으로 입력하세요.');
				setSubnets(calculateSubnetsByHostCount(networkAddress.trim(), prefix.trim(), Number(desiredHosts)));
			} catch (error) {
				if (!(error instanceof RangeError)) throw error;
				setSubnets([]);
				setHostError(error.message);
			}
		}
	};

	const styles = getStyles(darkMode);
	const colors = darkMode ? colorsDark : colorsLight;

	// plain text 생성 (한 줄당 하나의 서브넷, 예: subnet 0: 192.168.1.0/27 255.255.255.224 (192.168.1.0~192.168.1.31 ) )
	const plainText = subnets
		.map((s, i) => `subnet ${i}: ${s.networkAddress}/${s.prefixSize} ${s.subnetMask} (${s.networkAddress}~${s.broadcastAddress} )`)
		.join('\n');

	return (
		<div style={styles.page}>
			<div style={styles.card}>
				<div style={styles.header}>
					<div>
						<div style={styles.title}>서브넷 계산기</div>
					</div>

					{/* 다크 모드 토글 */}
					<div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
						<button
							style={styles.toggleBtn}
							onClick={() => setDarkMode((v) => !v)}
							aria-pressed={darkMode}
							title="다크모드 전환"
						>
							{darkMode ? '다크 모드' : '라이트 모드'}
						</button>
					</div>
				</div>

				<div style={styles.formRow}>
					<input
						aria-label="네트워크 주소"
						style={{ ...styles.input, flex: 1 }}
						type="text"
						placeholder="예: 192.168.0.0/24"
						value={networkAddressWithPrefix}
						onChange={(e) => setNetworkAddressWithPrefix(e.target.value)}
					/>
					<button
						style={styles.button}
						onClick={calculate}
						aria-label="계산하기"
						title="계산하기"
					>
						계산하기
					</button>
				</div>

				<div style={{ ...styles.formRow, justifyContent: 'space-between' }}>
					<div style={styles.radioGroup} role="radiogroup" aria-label="계산 타입">
						<label style={styles.radioLabel}>
							<input
								type="radio"
								name="calculationType"
								checked={calculationType === 'subnetCount'}
								onChange={() => setCalculationType('subnetCount')}
								aria-checked={calculationType === 'subnetCount'}
							/>
							<span>서브넷 개수</span>
						</label>
						<label style={styles.radioLabel}>
							<input
								type="radio"
								name="calculationType"
								checked={calculationType === 'hostCount'}
								onChange={() => setCalculationType('hostCount')}
								aria-checked={calculationType === 'hostCount'}
							/>
							<span>서브넷당 사용 가능한 호스트 수</span>
						</label>
					</div>

					{calculationType === 'subnetCount' && (
						<input
							aria-label="원하는 서브넷 개수"
							style={styles.input}
							type="number"
							min={0}
							placeholder="원하는 서브넷 개수"
							onChange={(e) => setDesiredSubnets(Number(e.target.value))}
						/>
					)}
					{calculationType === 'hostCount' && (
						<input
							aria-label="원하는 호스트 개수"
							style={styles.input}
							type="number"
							min={1}
							value={desiredHosts}
							placeholder="원하는 호스트 개수"
							onChange={(e) => setDesiredHosts(e.target.value)}
						/>
					)}
				</div>

				{calculationType === 'hostCount' && hostError && <div role="alert">{hostError}</div>}
				{subnets.length > 0 && (
					<div style={styles.results}>
						<div style={{ marginBottom: 10, fontWeight: 700, color: styles.title.color as string }}>계산 결과</div>

						<div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
							<button
								style={styles.toggleBtn}
								onClick={() => setPlainTextView((v) => !v)}
								aria-pressed={plainTextView}
								title="평문 보기 전환"
							>
								{plainTextView ? '평문 숨기기' : '평문 보기'}
							</button>
						</div>

						{!plainTextView && (
							<div style={styles.resultList}>
								{subnets.map((subnet, index) => {
									const accent = colors[index % colors.length].accent;
									return (
										<div key={index} style={styles.resultItem}>
											<div style={styles.resultLine}>
												<div style={{ ...styles.indexBadge, background: accent }}>{index}</div>
												<div style={styles.networkPart}>{`${subnet.networkAddress}/${subnet.prefixSize}`}</div>
												<div style={styles.detailParts}>
													<div style={{ ...styles.pill, ...styles.maskPill }}>{subnet.subnetMask}</div>
													<div style={{ ...styles.pill, ...styles.rangePill }}>{`${subnet.networkAddress} ~ ${subnet.broadcastAddress}`}</div>
												</div>
											</div>
										</div>
									);
								})}
							</div>
						)}

						{plainTextView && (
							<textarea readOnly value={plainText} style={styles.plainTextBox} />
						)}
					</div>
				)}
			</div>
		</div>
	);
};

export default SubnetCalculator;
