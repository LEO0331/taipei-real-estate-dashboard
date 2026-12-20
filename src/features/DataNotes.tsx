import { type Language } from '../models';
import { copy } from '../i18n';
import { base } from './resources';
function DataNotes({ language }: { language: Language }) {
  const t = copy[language];
  return (
    <article className="notes">
      <h2>{t.dataNotes}</h2>
      {language === 'zh' ? (
        <>
          <p>
            本網站整理臺北市公開資料中的實價登錄、每季動態分析、住宅價格指數、住宅租金指數、土地使用管制、消費者物價指數、城市用電、地價稅級距、使用執照摘要、所得收入與人口年齡資料，僅供資料探索與區域或市場趨勢觀察使用，並非不動產估價、租金估價、建物安全判定、產權查證、合法使用認定、稅務判斷、土地使用管制證明、建築許可、開發權利判定、投資建議或價格預測。
          </p>
          <ul>
            <li>週報總價以萬元轉為新臺幣；買賣單價由萬元/坪轉為新臺幣/坪。租賃單價保留元/坪/月。</li>
            <li>民國年加 1911 轉為西元年；無法辨識的日期保留原值並寫入轉換報告。</li>
            <li>{t.residentialPriceIndexDataNote}</li>
            <li>{t.residentialPriceIndexInterpretationNote}</li>
            <li>
              住宅價格季指數以實價登錄資料庫為基礎，整理全市、公寓、大樓、小宅與12行政區季資料；欄位包含季指數、季變動率、標準住宅總價與標準住宅單價。季指數不代表個別住宅估價、實際成交價格、購屋建議、售屋建議、投資建議、房貸建議或價格預測。
            </li>
            <li>住宅價格季指數未提供個別地址或經緯度；本網站不建立精確地圖點位，行政區排名排除全市與住宅類型列。</li>
            <li>
              土地使用內容與使用管制彙整表提供行政區、分區、筆數、建蔽率、容積率上限與面積；本網站只做行政區與分區層級整理，不建立精確地圖點位、地號查詢、分區邊界或個別基地推論，衍生估算不代表可建面積、建築許可、土地使用管制證明、法律意見或開發權利保證。
            </li>
            <li>{t.rentIndexDataNote}</li>
            <li>{t.commercialOfficeRentIndexDataNote}</li>
            <li>{t.commercialOfficeRentIndexInterpretationNote}</li>
            <li>商辦租金指數不含行政區、地址或經緯度，本網站不建立地圖點位。</li>
            <li>
              所得收入資料以 Big5/CP950
              解碼，行政區排名排除「總平均」列；僅供所得與負擔能力背景觀察，不代表個別所得、稅務、貸款、投資、財務建議或市場預測，也不建立精確地圖點位。
            </li>
            <li>
              消費者物價指數基本分類年指數以 Big5/CP950
              解碼，民國年轉為西元年，並以語意分類鍵整理變動過的序號前綴；僅供物價、所得、租金與居住負擔背景使用，不代表個人或家庭實際通膨率、即時價格、房價預測、租金預測、購屋能力判斷、投資建議、房貸建議、政策成效判定、財務建議或官方背書，也不建立地圖點位。
            </li>
            <li>
              台灣電力公司臺北市售電量資料以 UTF-8-SIG 解碼並支援 Big5/CP950 fallback，民國年轉為西元年，[千度]
              欄位保留為千度並衍生
              kWh；僅供城市用電、公共設施需求與經濟活動背景，不代表即時用電、個別用戶或建物用電、行政區用電、電價、停電風險、電網可靠度、碳排放或能源效率評估，也不建立地圖點位。
            </li>
            <li>
              地價稅累進起點地價及課稅級距資料以 UTF-8-SIG 解碼並支援 Big5/CP950
              fallback，保留來源公式原文並解析一般土地級距、稅率、累進差額與不同用地稅率；解析結果僅供視覺化與來源欄位整理，不代表正式稅額計算、稅務建議、法律意見、節稅規劃、申報指引或官方計算結果。資料未提供地址、行政區、地段、地號或經緯度，因此不建立地圖點位、行政區分布或個別土地分析。
            </li>
            <li>
              動產擔保登記資料提供登記編號、核准日期、擔保類別、契約期間、債務人、擔保權人、標的物種類、所在地、標的物總金額與擔保債權金額等來源欄位；僅供融資與擔保背景觀察，不代表不動產抵押、房貸、即時權利狀態、信用評等、違約風險、法律意見、投資建議或完整債務資料庫。
            </li>
            <li>
              動產擔保登記資料未提供官方座標；本網站只解析地址文字中的行政區，不進行地理編碼或建立精確地圖點位。遮罩統編會原樣保留，不推測缺漏識別資訊。
            </li>
            <li>
              使用執照大型 XML 在建置階段串流解析成摘要、分年統計與分塊 JSON；前端不載入原始 XML，也不進行地址地理編碼。
            </li>
            <li>
              使用執照摘要僅供建物供給、建築年代與區域趨勢觀察，不等同正式使用執照謄本、最新建管資料、建物安全判定、產權查證、合法使用認定、不動產估價、租金估價或投資建議。
            </li>
            <li>
              動產質借處營業概況提供年度營運統計，欄位包含分處別、項目、本年質借件數、本金、現金利息收入與變賣金額；僅供社會經濟背景觀察，不代表房價、租金、房貸壓力、個人信用、貧窮程度、投資訊號、借貸建議或財務決策依據。
            </li>
            <li>人口資料使用行政區總計列，避免同時加總行政區、里別與男女列。</li>
          </ul>
        </>
      ) : (
        <>
          <p>
            This site organizes Taipei public-data records for real-price registration, quarterly market analysis,
            residential price indexes, residential rent index, land-use control, consumer price indexes, city
            electricity demand, land value tax brackets, building use-permit summaries, income, and population-by-age
            data for data exploration and regional or market trend observation only. It is not real-estate appraisal,
            rent appraisal, building-safety assessment, title verification, legal-use determination, tax judgment,
            zoning certificate, building permit, development-right determination, investment advice, or price
            prediction.
          </p>
          <ul>
            <li>
              Weekly total prices are converted from $10,000; sale unit prices are converted from $10,000/ping. Rental
              unit prices remain NTD/ping/month.
            </li>
            <li>ROC years are converted by adding 1911. Unparsed values remain in the report.</li>
            <li>{t.residentialPriceIndexDataNote}</li>
            <li>{t.residentialPriceIndexInterpretationNote}</li>
            <li>
              The residential price quarterly index is compiled from real-price registration data and organizes
              citywide, apartment, building, small-unit, and 12-district quarterly records. It includes quarterly index,
              quarterly change, standard total price, and standard unit price. It is not individual-home appraisal,
              actual transaction price, home-buying advice, home-selling advice, investment advice, mortgage advice, or
              price forecast.
            </li>
            <li>
              The residential price quarterly index has no individual address or coordinate fields. No exact map points
              are generated, and district rankings exclude citywide and housing-type rows.
            </li>
            <li>
              The land-use and development-control summary provides district, zoning name, count, BCR, FAR upper limit,
              and area. This site only summarizes district and zoning-name rows; it does not create exact map points,
              parcel lookup, zoning boundaries, or parcel-level rights inference. Derived estimates are not buildable
              area, building permission, zoning certification, legal advice, or development-right guarantees.
            </li>
            <li>{t.rentIndexDataNote}</li>
            <li>{t.commercialOfficeRentIndexDataNote}</li>
            <li>{t.commercialOfficeRentIndexInterpretationNote}</li>
            <li>
              Commercial office rent index data has no district, address, or coordinate fields; no map markers are
              generated.
            </li>
            <li>
              Income data is decoded as Big5/CP950, district rankings exclude the city-average row, and the data is
              income and affordability context only. It is not individual income, tax, lending, investment, financial
              advice, or market prediction, and no exact map points are generated.
            </li>
            <li>
              Annual CPI by basic classification is decoded as Big5/CP950, ROC years are converted to Gregorian years,
              and semantic keys normalize source labels whose ordinal prefixes changed. It is price, income, rent, and
              housing-affordability context only, not individual or household inflation, realtime prices, housing/rent
              forecasts, home-purchasing ability determination, investment advice, mortgage advice, policy-effectiveness
              determination, financial advice, or official endorsement. No map points are generated.
            </li>
            <li>
              Taipower Taipei electricity sales data is decoded as UTF-8-SIG with Big5/CP950 fallback, ROC years are
              converted to Gregorian years, and [thousand kWh] fields are preserved while derived kWh fields are
              generated. It is city electricity, infrastructure demand, and economic-activity context only, not realtime
              demand, individual or building-level use, district-level electricity distribution, prices, outage risk,
              grid reliability, carbon emissions, or energy-efficiency assessment. No map points are generated.
            </li>
            <li>
              Land value tax progressive starting point and bracket data is decoded as UTF-8-SIG with Big5/CP950
              fallback. This site preserves source formulas and parses general land brackets, tax rates, progressive
              difference amounts, and land-use-specific tax rates. Parsed values are for visualization and source-field
              organization only, not official tax calculation, tax advice, legal advice, tax planning, filing guidance,
              or official calculation result. The data has no address, district, land section, parcel number, or
              coordinates, so no map points, district distributions, or individual land-parcel analysis are generated.
            </li>
            <li>
              Movable property secured transaction records provide source fields such as registration number, approval
              date, secured transaction type, contract period, debtor, secured party, collateral type, collateral
              location, collateral value, and secured debt amount. They are financing and collateral context only, not
              real-estate mortgages, housing loans, real-time rights status, credit ratings, default risk, legal advice,
              investment advice, or a complete debt registry.
            </li>
            <li>
              Movable property secured transaction records have no official coordinates. This site only parses districts
              from source text and does not geocode or create exact map points. Masked business numbers are preserved as
              source text and not inferred.
            </li>
            <li>
              Large use-permit XML is parsed through a build-time stream into summaries, yearly statistics, and chunked
              JSON. The frontend never loads raw XML or geocodes addresses.
            </li>
            <li>
              Use-permit summaries are building-stock context only; they are not official transcripts, current
              building-management records, safety assessments, title verification, legal-use determination, appraisal,
              or investment advice.
            </li>
            <li>
              Movable-property pledge business statistics are annual operating statistics for socioeconomic context
              only. They do not represent real-estate prices, rents, mortgage stress, individual credit status, poverty
              level, investment signals, lending advice, or financial decisions.
            </li>
            <li>District total population rows avoid double-counting district, village, male, and female levels.</li>
          </ul>
        </>
      )}
      <div className="source-links">
        <a href="https://data.taipei/dataset/detail?id=a9a97996-3a55-46c8-9076-e5ebdefad6dc">臺北市實價周報</a>
        <a href="https://data.taipei/dataset/detail?id=ce4ea2c6-6334-44f8-945a-5705492b187d">臺北市住宅價格月指數</a>
        <a href="https://data.taipei/dataset/detail?id=954911b5-896d-4ae1-9ebe-87c4ba8a191e">臺北市住宅價格季指數</a>
        <a href="https://data.taipei/dataset/detail?id=53e5ee8d-9a90-42bc-9874-3a8747ae6afa">每季動態分析</a>
        <a href="https://data.taipei/dataset/detail?id=029c6d0d-c880-4de7-b2fb-9e56669a6f20">住宅租金指數</a>
        <a href="https://data.taipei/dataset/detail?id=8a3d1df7-9169-4dd0-ae0a-949d970e9bb3">商辦租金指數</a>
        <a href="https://data.taipei/dataset/detail?id=7ee57050-4d27-482c-bae5-ebd15ca86702">
          臺北市消費者物價指數基本分類年指數
        </a>
        <a href="https://data.taipei/dataset/detail?id=9bfb5424-1996-461a-b19b-f75101e2f459">
          台灣電力公司臺北市售電量
        </a>
        <a href="https://data.taipei/dataset/detail?id=d61ca24b-7b2b-4e75-8004-c568902e6300">
          臺北市土地使用內容與使用管制彙整表
        </a>
        <a href="https://data.taipei/dataset/detail?id=60e5f439-0cc0-4163-a91e-98241b6846c3">
          地價稅累進起點地價及課稅級距
        </a>
        <a href="https://data.taipei/dataset/detail?id=c876ff02-af2e-4eb8-bd33-d444f5052733">臺北市歷年使用執照摘要</a>
        <a href="https://data.taipei/dataset/detail?id=33da4ba0-c366-45eb-a71f-1991e6455ed6">
          臺北市所得收入者每人所得
        </a>
        <a href="https://data.taipei/dataset/detail?id=a6394e3f-3514-4542-87bd-de4310a40db3">人口年齡資料</a>
        <a href="https://data.taipei/dataset/detail?id=da9ed005-8f06-446a-b61a-d46e7d8d6ac9">
          臺北市動產質借處營業概況
        </a>
        <a href="https://data.taipei/dataset/detail?id=cb964837-c602-4238-b6c0-f63ad1094d5e">臺北市動產擔保登記資料</a>
        <a href={`${base}data/conversion-report.json`}>{language === 'zh' ? '轉換報告' : 'Conversion report'}</a>
      </div>
    </article>
  );
}
export default DataNotes;
