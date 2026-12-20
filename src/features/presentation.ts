import {
  type Language,
  type ResidentialRentIndexCategory,
  type ResidentialPriceIndexCategory,
  type CommercialOfficeRentIndexCategory,
} from '../models';
import {
  copy,
  districtEn,
  rentIndexCategoryLabel,
  priceIndexCategoryLabel,
  commercialOfficeRentCategoryLabel,
} from '../i18n';
export const colors = ['#b24738', '#356f9d', '#737d68', '#c58a43', '#775f86', '#408579'];
export const formatNtd = (value: number | undefined, language: Language) => {
  if (value === undefined) return '—';
  if (language === 'zh')
    return value >= 10_000
      ? `${(value / 10_000).toLocaleString('zh-TW', { maximumFractionDigits: 0 })} 萬`
      : `$${value.toLocaleString('zh-TW')}`;
  return `$${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
};
export const formatUnitPrice = (value: number | undefined, language: Language) =>
  value === undefined
    ? '—'
    : language === 'zh'
      ? `${(value / 10_000).toLocaleString('zh-TW', { maximumFractionDigits: 1 })} 萬元/坪`
      : `${formatNtd(value, language)} / ping`;
export const formatPercent = (value: number | undefined) =>
  value === undefined ? '—' : `${(value * 100).toFixed(1)}%`;
export const formatSourcePercent = (value: number | undefined) => (value === undefined ? '—' : `${value.toFixed(2)}%`);
export const formatRentUnit = (value: number | undefined, language: Language) =>
  value === undefined
    ? '—'
    : `${value.toLocaleString(language === 'zh' ? 'zh-TW' : 'en-US', { maximumFractionDigits: 0 })} ${copy[language].standardRentUnitPriceUnit}`;
export const formatWan = (value: number | undefined, language: Language, unit: string) =>
  value === undefined
    ? '—'
    : `${value.toLocaleString(language === 'zh' ? 'zh-TW' : 'en-US', { maximumFractionDigits: 2 })} ${unit}`;
export const formatThousandKwh = (value: number | undefined, language: Language) =>
  value === undefined
    ? '—'
    : `${value.toLocaleString(language === 'zh' ? 'zh-TW' : 'en-US', { maximumFractionDigits: 0 })} ${language === 'zh' ? '千度' : 'thousand kWh'}`;
export const formatKwh = (value: number | undefined, language: Language) =>
  value === undefined
    ? '—'
    : `${value.toLocaleString(language === 'zh' ? 'zh-TW' : 'en-US', { maximumFractionDigits: 0 })} kWh`;
export const formatPermille = (value: number | undefined) => (value === undefined ? '—' : `${value.toLocaleString()}‰`);
export const formatArea = (valueSqm: number | undefined, language: Language) =>
  valueSqm === undefined
    ? '—'
    : `${(valueSqm / 10_000).toLocaleString(language === 'zh' ? 'zh-TW' : 'en-US', { maximumFractionDigits: 1 })} ha`;
export const formatPriceAxis = (value: number, language: Language) =>
  language === 'zh' ? `${Math.round(value / 10_000)}萬` : `${Math.round(value / 1_000)}k`;
export const districtLabel = (district: string | undefined, language: Language) =>
  !district ? '—' : language === 'zh' ? district : (districtEn[district] ?? district);
export const rentCategoryLabel = (category: ResidentialRentIndexCategory, language: Language) =>
  rentIndexCategoryLabel[category]?.[language] ?? category;
export const priceCategoryLabel = (category: ResidentialPriceIndexCategory, language: Language) =>
  priceIndexCategoryLabel[category]?.[language] ?? category;
export const commercialRentCategoryLabel = (category: CommercialOfficeRentIndexCategory, language: Language) =>
  commercialOfficeRentCategoryLabel[category]?.[language] ?? category;
