import sunset from "../../assets/images/homePage/sunset.webp";
import cali from "../../assets/images/homePage/cali.webp";

function Accommodations() {
  return (
    <>
      <div className="planListContainer">
        <div className="planListImageContainer">
          <img
            src={sunset}
            alt=""
            className="planListImage imageLarge textBlur"
          />
        </div>
        <li key="example - 2" className="textBlur">
          <span style={{ fontWeight: "bold" }}>Example hotel</span>: Upgrade to
          see full results. A historic boutique hotel near Bourbon Street, the
          Inn on St Ann offers quirky rooms with original features and a
          charming central courtyard for your morning coffee. It's a well-priced
          and atmospheric stay right in the thick of it all. $100 - $200 per
          night.
        </li>
      </div>
      <div className="planListContainer">
        <div className="planListImageContainer">
          <img
            src={cali}
            alt=""
            className="planListImage imageLarge textBlur"
          />
        </div>

        <li key="example - 3" className="textBlur">
          <span style={{ fontWeight: "bold" }}>Example boutique hotel</span>:
          Upgrade to see full results. A historic boutique hotel near Bourbon
          Street, the Inn on St Ann offers quirky rooms with original features
          and a charming central courtyard for your morning coffee. It's a
          well-priced and atmospheric stay right in the thick of it all.
        </li>
      </div>
    </>
  );
}

export default Accommodations;
