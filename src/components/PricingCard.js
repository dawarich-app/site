import content from '@locale-content/components/PricingCard.json';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { interpolate } from '@docusaurus/Interpolate';
import { euroParts, formatEuro } from '@site/src/i18n/formatEuro';
import { SmartLink } from '@site/src/i18n/RichText';
import React, { useState } from "react";
import { DwIcon } from "@site/src/data/pricingPlans";
import WaitlistForm from "./WaitlistForm";
import styles from "./PricingCard.module.css";

export default function PricingCard({ plan, popular = false, deemph = false }) {
	const [billing, setBilling] = useState("annual");
	const hasMonthly = Boolean(plan.priceMonthly);
	const monthly = hasMonthly && billing === "monthly";
	// Annual billing still leads with the price per month; the yearly total sits underneath.
	const bigPrice = monthly ? Number(plan.priceMonthly) : Math.round((Number(plan.price) / 12) * 100) / 100;
	const { i18n } = useDocusaurusContext();
	const euro = (amount) => formatEuro(Number(amount), { locale: i18n.currentLocale });
	const priceParts = euroParts(bigPrice, { locale: i18n.currentLocale, decimals: 2 });

	const cardClass = [
		styles.card,
		plan.accent === "teal" ? styles.accentTeal : styles.accentBlue,
		popular ? styles.popular : "",
		deemph ? styles.deemph : "",
	]
		.filter(Boolean)
		.join(" ");

	return (
		<div className={cardClass}>
			{popular && <div className={styles.mapWash} aria-hidden="true" />}

			{popular && (
				<div className={styles.ribbon}>
					<DwIcon name="sparkles" size={12} stroke={2.4} />{content.ribbon}
				</div>
			)}
			{deemph && <div className={styles.comingSoon}>{content.comingSoon}</div>}

			<div className={styles.header}>
				<span className={styles.planIcon}>
					<DwIcon name={plan.icon} size={20} stroke={2} />
				</span>
				<span className={styles.planName}>{plan.name}</span>
			</div>

			{plan.price && (
				<div className={styles.priceBlock}>
					<div className={styles.priceTopRow}>
						{hasMonthly && plan.save && !monthly && (
							<span className={styles.saveBadge}>
								<DwIcon name="trending-up" size={12} stroke={2.4} /> {plan.save}
							</span>
						)}
					</div>
					<div className={styles.priceMainRow}>
						{priceParts.before && <span className={styles.currency}>{priceParts.before}</span>}
						<span className={styles.bigPrice}>{priceParts.amount}</span>
						{priceParts.after && <span className={styles.currency}>{priceParts.after}</span>}
						<span className={styles.period}>{content.periodMonth}</span>
					</div>
					<div className={styles.perMonth}>
						{monthly ? content.billedMonthly : interpolate(content.billedYearly, { price: euro(plan.price) })}
					</div>
				</div>
			)}

			{hasMonthly && (
				<div className={styles.toggleRow}>
					<div className={styles.toggleTrack}>
						{["monthly", "annual"].map((opt) => (
							<button
								key={opt}
								type="button"
								className={`${styles.toggleBtn} ${billing === opt ? styles.toggleActive : ""}`}
								onClick={() => setBilling(opt)}
							>
								{content.billing[opt]}
							</button>
						))}
					</div>
					{billing === "monthly" && (
						<span className={styles.toggleHint}>{plan.saveHint}</span>
					)}
				</div>
			)}

			{plan.urgency && (
				<div className={styles.urgency}>
					<DwIcon name="lock" size={15} stroke={2} className={styles.urgencyIcon} />
					<span>{plan.urgency}</span>
				</div>
			)}

			{(monthly ? plan.perDayMonthly : plan.perDay) && (
				<div className={styles.perDay}>
					<DwIcon name="zap" size={13} stroke={2.4} />{" "}
					{monthly ? plan.perDayMonthly : plan.perDay}
				</div>
			)}

			<p className={styles.tagline}>{plan.tagline}</p>

			<div className={styles.divider} />

			{plan.featuresHeading && (
				<div className={styles.featuresHeading}>{plan.featuresHeading}</div>
			)}

			<ul className={styles.features}>
				{plan.features.map((f, i) => (
					<li key={i} className={styles.featureRow}>
						<span className={styles.featureChip}>
							<DwIcon name={f.icon} size={15} stroke={2} />
						</span>
						<span className={styles.featureLabel}>{f.label}</span>
					</li>
				))}
			</ul>

			<div className={styles.spacer} />

			{plan.valueStack && (
				<div className={styles.valueStack}>
					{plan.valueStack.items.map((item, i) => (
						<div key={i} className={styles.valueRow}>
							<span className={item.bonus ? styles.valueBonus : ""}>
								{item.bonus ? content.bonusPrefix : ""}
								{item.label}
							</span>
							<span className={styles.valueAmount}>{euro(item.value)}</span>
						</div>
					))}
					<div className={styles.valueTotalRow}>
						<span>{content.totalValue}</span>
						<span className={styles.valueTotal}>
							{euro(plan.valueStack.total)}
						</span>
					</div>
					<div className={styles.valuePayLine}>{plan.valueStack.payLine}</div>
				</div>
			)}

			{plan.waitlistListId ? (
				<WaitlistForm
					listId={plan.waitlistListId}
					heading={content.heading}
					subtext={content.subtext}
					buttonLabel={content.buttonLabel}
					note={content.note}
				/>
			) : (
				<>
					<div className={styles.guarantee}>
						<DwIcon name="shield-check" size={15} stroke={2} />{content.guarantee}
					</div>

					<SmartLink
						href={plan.href}
						className={`${styles.cta} ${plan.ctaStyle === "primary" ? styles.ctaPrimary : styles.ctaOutline}`}
					>
						{plan.cta}
					</SmartLink>

					<div className={styles.footnote}>{plan.footnote}</div>
				</>
			)}
		</div>
	);
}
