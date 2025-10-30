// src/App.jsx
import { useState } from 'react';
import { Diamond, Info, X, AlertCircle } from 'lucide-react';
import { getPriceEstimate } from './services/api';
import './App.css';

function App() {
  const [formData, setFormData] = useState({
    carat: 1.0,
    cut: 'Ideal',
    clarity: 'VS1',
    color: 'G',
    shape: 'Round',
    certification: 'GIA',
    condition: 'New',
    type: 'Natural'
  });

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeInfo, setActiveInfo] = useState(null);

  const infoContent = {
    carat: {
      title: 'Carat',
      description: 'Weight of the diamond. One carat equals 200 milligrams. Larger diamonds are rarer and more valuable.'
    },
    cut: {
      title: 'Cut',
      description: 'Quality of the diamond\'s proportions and finish. Excellent cut creates maximum brilliance and sparkle.'
    },
    color: {
      title: 'Color',
      description: 'Absence of color in white diamonds. Graded D (colorless) to Z (light yellow). Higher grades are more valuable.'
    },
    clarity: {
      title: 'Clarity',
      description: 'Presence of internal or external flaws. Ranges from FL (flawless) to I (included). Fewer inclusions mean higher value.'
    }
  };

  const shapes = [
    { name: 'Round', icon: '●' },
    { name: 'Oval', icon: '⬭' },
    { name: 'Emerald', icon: '▭' },
    { name: 'Cushion', icon: '◆' },
    { name: 'Princess', icon: '◆' },
    { name: 'Pear', icon: '◐' },
    { name: 'Marquise', icon: '◊' },
    { name: 'Heart', icon: '♥' }
  ];

  const handleInputChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
    setError(null);
  };

  const calculatePrice = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const estimate = await getPriceEstimate(formData);
      
      setResults({
        lowPrice: estimate.low_price,
        midPrice: estimate.mid_price,
        highPrice: estimate.high_price,
        comparableCount: estimate.comparable_count,
        confidenceScore: estimate.confidence_score
      });
      
    } catch (err) {
      console.error('Error:', err);
      setError(err.response?.data?.detail || 'Failed to get price estimate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(to bottom right, #f8fafc, #e2e8f0)', padding: '1.5rem' }}>
      <div style={{ maxWidth: '28rem', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', padding: '1rem', paddingTop: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
            <Diamond size={40} color="#2563eb" />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '0.25rem' }}>
            Diamond Price Benchmarking
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
            Your trusted "Kelley Blue Book" for diamonds
          </p>
        </div>

        {activeInfo && (
          <div style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
            padding: '1rem'
          }}>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '0.5rem',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              maxWidth: '28rem',
              width: '100%',
              padding: '1.5rem',
              position: 'relative'
            }}>
              <button
                onClick={() => setActiveInfo(null)}
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  color: '#9ca3af',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                <X size={20} />
              </button>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1e3a8a', marginBottom: '0.75rem' }}>
                {infoContent[activeInfo].title}
              </h3>
              <p style={{ color: '#374151', lineHeight: '1.625', fontSize: '0.875rem' }}>
                {infoContent[activeInfo].description}
              </p>
            </div>
          </div>
        )}

        {error && (
          <div style={{
            backgroundColor: '#fee2e2',
            border: '1px solid #fca5a5',
            borderRadius: '0.5rem',
            padding: '1rem',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem'
          }}>
            <AlertCircle size={20} color="#dc2626" style={{ flexShrink: 0, marginTop: '0.125rem' }} />
            <div>
              <p style={{ fontWeight: '600', color: '#991b1b', marginBottom: '0.25rem' }}>Error</p>
              <p style={{ fontSize: '0.875rem', color: '#7f1d1d' }}>{error}</p>
            </div>
          </div>
        )}

        <div style={{
          backgroundColor: 'white',
          borderTopLeftRadius: '1.5rem',
          borderTopRightRadius: '1.5rem',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          padding: '1rem'
        }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1.5rem' }}>
            Diamond Attributes
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827', display: 'block', marginBottom: '0.75rem' }}>
                Diamond Origin
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {['Natural', 'Lab Grown'].map(type => (
                  <button
                    key={type}
                    onClick={() => handleInputChange('type', type)}
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      borderRadius: '9999px',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      border: 'none',
                      cursor: 'pointer',
                      backgroundColor: formData.type === type ? '#0f766e' : '#f3f4f6',
                      color: formData.type === type ? 'white' : '#374151',
                      transition: 'all 0.2s'
                    }}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827', display: 'block', marginBottom: '0.75rem' }}>
                Diamond Shape
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
                {shapes.map(shape => (
                  <button
                    key={shape.name}
                    onClick={() => handleInputChange('shape', shape.name)}
                    style={{
                      padding: '0.5rem',
                      borderRadius: '0.5rem',
                      border: `2px solid ${formData.shape === shape.name ? '#0f766e' : '#e5e7eb'}`,
                      backgroundColor: formData.shape === shape.name ? '#ccfbf1' : 'white',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      transition: 'all 0.2s'
                    }}
                  >
                    <span style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{shape.icon}</span>
                    <span style={{ fontSize: '0.75rem', textAlign: 'center', fontWeight: '500' }}>{shape.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>Carat</label>
                <button
                  onClick={() => setActiveInfo('carat')}
                  style={{ color: '#9ca3af', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <Info size={16} />
                </button>
              </div>
              <input
                type="range"
                min="0.28"
                max="12.03"
                step="0.01"
                value={formData.carat}
                onChange={(e) => handleInputChange('carat', parseFloat(e.target.value))}
                style={{ width: '100%', height: '0.5rem', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>0.28</span>
                <input
                  type="number"
                  min="0.28"
                  max="12.03"
                  step="0.01"
                  value={formData.carat}
                  onChange={(e) => {
                    const value = parseFloat(e.target.value);
                    if (!isNaN(value) && value >= 0.28 && value <= 12.03) {
                      handleInputChange('carat', value);
                    }
                  }}
                  style={{
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    color: '#111827',
                    textAlign: 'center',
                    width: '5rem',
                    padding: '0.25rem 0.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.25rem'
                  }}
                />
                <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>12.03</span>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>Cut</label>
                <button
                  onClick={() => setActiveInfo('cut')}
                  style={{ color: '#9ca3af', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <Info size={16} />
                </button>
              </div>
              <select
                value={formData.cut}
                onChange={(e) => handleInputChange('cut', e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem'
                }}
              >
                <option>Fair</option>
                <option>Good</option>
                <option>Very Good</option>
                <option>Ideal</option>
                <option>Super Ideal</option>
              </select>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>Color</label>
                <button
                  onClick={() => setActiveInfo('color')}
                  style={{ color: '#9ca3af', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <Info size={16} />
                </button>
              </div>
              <select
                value={formData.color}
                onChange={(e) => handleInputChange('color', e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem'
                }}
              >
                <option>D</option>
                <option>E</option>
                <option>F</option>
                <option>G</option>
                <option>H</option>
                <option>I</option>
                <option>J</option>
              </select>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>Clarity</label>
                <button
                  onClick={() => setActiveInfo('clarity')}
                  style={{ color: '#9ca3af', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <Info size={16} />
                </button>
              </div>
              <select
                value={formData.clarity}
                onChange={(e) => handleInputChange('clarity', e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem'
                }}
              >
                <option>FL</option>
                <option>IF</option>
                <option>VVS1</option>
                <option>VVS2</option>
                <option>VS1</option>
                <option>VS2</option>
                <option>SI1</option>
                <option>SI2</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827', display: 'block', marginBottom: '0.5rem' }}>
                Certification
              </label>
              <select
                value={formData.certification}
                onChange={(e) => handleInputChange('certification', e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem'
                }}
              >
                <option>GIA</option>
                <option>IGI</option>
                <option>AGS</option>
                <option>EGL</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827', display: 'block', marginBottom: '0.5rem' }}>
                Condition
              </label>
              <select
                value={formData.condition}
                onChange={(e) => handleInputChange('condition', e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem'
                }}
              >
                <option>New</option>
                <option>Used</option>
              </select>
            </div>

            <button
              onClick={calculatePrice}
              disabled={loading}
              style={{
                width: '100%',
                backgroundColor: loading ? '#9ca3af' : '#0f766e',
                color: 'white',
                padding: '1rem',
                borderRadius: '0.5rem',
                fontWeight: '500',
                border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.2s'
              }}
            >
              {loading ? 'Calculating...' : 'Get Price Estimate'}
            </button>
          </div>
        </div>

        {results && (
          <div style={{ marginTop: '1rem', padding: '1rem' }}>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              padding: '1rem'
            }}>
              <h2 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
                Fair Market Price Range
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                <div style={{ textAlign: 'center', padding: '0.75rem', backgroundColor: '#dbeafe', borderRadius: '0.5rem' }}>
                  <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>Wholesale</p>
                  <p style={{ fontSize: '1rem', fontWeight: 'bold', color: '#2563eb' }}>
                    ${(results.lowPrice / 1000).toFixed(1)}K
                  </p>
                </div>
                <div style={{ textAlign: 'center', padding: '0.75rem', backgroundColor: '#bfdbfe', borderRadius: '0.5rem' }}>
                  <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>Average</p>
                  <p style={{ fontSize: '1rem', fontWeight: 'bold', color: '#1d4ed8' }}>
                    ${(results.midPrice / 1000).toFixed(1)}K
                  </p>
                </div>
                <div style={{ textAlign: 'center', padding: '0.75rem', backgroundColor: '#dbeafe', borderRadius: '0.5rem' }}>
                  <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>Premium</p>
                  <p style={{ fontSize: '1rem', fontWeight: 'bold', color: '#2563eb' }}>
                    ${(results.highPrice / 1000).toFixed(1)}K
                  </p>
                </div>
              </div>

              <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: '#f9fafb', borderRadius: '0.5rem' }}>
                <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  <strong>Your Diamond:</strong> {formData.carat.toFixed(2)}ct {formData.cut} {formData.shape}, 
                  {formData.color} color, {formData.clarity} clarity
                </p>
                <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem' }}>
                  <strong>Confidence:</strong> {(results.confidenceScore * 100).toFixed(0)}% 
                  ({results.comparableCount} comparable diamonds found)
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;