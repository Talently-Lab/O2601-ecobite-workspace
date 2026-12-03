import './Spinner.css';
import spinner from '../../../assets/spinner-frame.svg';

const Spinner = ({ width = 100, height = 100, floating = false }) => {
  return (
    <div
      className={`spinner ${floating ? 'spinner-floating' : ''}`}
      style={{
        width: `${width}px`,
        height: `${height}px`,
      }}
    >
            <div className="spinner-pulse">
        <img src={spinner} alt="" />
      </div>
    </div>
  );
};

export default Spinner;