import React, { useState } from 'react';
import { Upload, Camera, Brain, Eye, Zap, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import axios from 'axios';
import './App.css';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [predictions, setPredictions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedModel, setSelectedModel] = useState('all');

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setPredictions(null);
      setError(null);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setPredictions(null);
      setError(null);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  const classifyImage = async () => {
    if (!selectedFile) {
      setError('Please select an image for classification');
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const endpoint = selectedModel === 'all' ? '/predict' : `/predict/${selectedModel}`;
      const response = await axios.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setPredictions(response.data);
    } catch (err) {
      setError(`Error: ${err.response?.data?.detail || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceIcon = (confidence) => {
    if (confidence >= 0.8) return <CheckCircle className="w-5 h-5 text-green-600" />;
    if (confidence >= 0.6) return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    return <XCircle className="w-5 h-5 text-red-600" />;
  };

  const ModelIcon = ({ model }) => {
    switch (model) {
      case 'cnn':
        return <Brain className="w-6 h-6" />;
      case 'vit':
        return <Eye className="w-6 h-6" />;
      case 'yolo':
        return <Zap className="w-6 h-6" />;
      default:
        return <Brain className="w-6 h-6" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🏥 Mole Classification
          </h1>
          <p className="text-gray-600 text-lg">
            Mole analysis using artificial intelligence
          </p>
        </header>

        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Upload Section */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-2xl font-semibold mb-4 text-gray-800">
                Image Upload
              </h2>

              <div
                className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-400 transition-colors cursor-pointer"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => document.getElementById('file-input').click()}
              >
                <input
                  id="file-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                {previewUrl ? (
                  <div className="space-y-4">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="max-w-full max-h-64 mx-auto rounded-lg shadow-md"
                    />
                    <p className="text-sm text-gray-600">{selectedFile?.name}</p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        document.getElementById('file-input').click();
                      }}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      Change image
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Upload className="w-16 h-16 mx-auto text-gray-400" />
                    <div>
                      <p className="text-lg text-gray-600">Drag image here</p>
                      <p className="text-sm text-gray-500">or click to select file</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Model Selection */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Analysis model:
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All models</option>
                  <option value="cnn">Baseline CNN</option>
                  <option value="vit">Vision Transformer (ViT)</option>
                  <option value="yolo">YOLO v8</option>
                </select>
              </div>

              {/* Classify Button */}
              <button
                onClick={classifyImage}
                disabled={!selectedFile || loading}
                className="w-full mt-6 bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <div className="loading-spinner w-5 h-5"></div>
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-5 h-5" />
                    <span>Classify</span>
                  </>
                )}
              </button>

              {/* Error Message */}
              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600">{error}</p>
                </div>
              )}
            </div>

            {/* Results Section */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-2xl font-semibold mb-4 text-gray-800">Analysis Results</h2>

              {predictions ? (
                <div className="space-y-4">
                  {predictions.predictions ? (
                    Object.entries(predictions.predictions).map(([model, result]) => (
                      <div key={model} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center space-x-2 mb-3">
                          <ModelIcon model={model} />
                          <h3 className="font-semibold text-lg">{result.model || model.toUpperCase()}</h3>
                        </div>

                        {result.image && (
                          <>
                            <img
                              src={result.image}
                              alt={`${model} result`}
                              className="max-w-full rounded-lg mb-4 shadow"
                            />
                          </>
                        )}


                        {result.error ? (
                          <p className="text-red-600">{result.error}</p>
                        ) : (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-medium">Prediction:</span>
                              <span className="text-lg font-bold text-blue-600">{result.prediction}</span>
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="font-medium">Confidence:</span>
                              <div className="flex items-center space-x-2">
                                <span className={`font-bold ${getConfidenceColor(result.confidence)}`}>
                                  {(result.confidence * 100).toFixed(1)}%
                                </span>
                                {getConfidenceIcon(result.confidence)}
                              </div>
                            </div>

                            {result.all_probabilities && (
                              <details className="mt-3">
                                <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-800">
                                  All probabilities
                                </summary>
                                <div className="mt-2 space-y-1">
                                  {Object.entries(result.all_probabilities).map(([cls, prob]) => (
                                    <div key={cls} className="flex justify-between text-sm">
                                      <span className="text-gray-600">{cls}:</span>
                                      <span className="font-medium">{(prob * 100).toFixed(1)}%</span>
                                    </div>
                                  ))}
                                </div>
                              </details>
                            )}

                            {result.note && (
                              <p className="text-sm text-gray-500 italic mt-2">{result.note}</p>
                            )}

                            {Array.isArray(result.detections) && result.detections.length > 0 ? (
                              <div className="mt-3">
                                <p className="text-sm font-medium text-gray-700 mb-2">
                                  Lesions found: {result.detections.length}
                                </p>
                                <div className="space-y-2">
                                  {result.detections.map((detection, index) => {
                                    const box = detection.bbox || detection.box || [];
                                    const label = detection.class || detection.label || 'Unknown';
                                    const conf = detection.confidence || detection.conf || 0;

                                    return (
                                      <div key={index} className="text-xs bg-yellow-50 border border-yellow-200 rounded p-2">
                                        <div className="flex justify-between items-center">
                                          <span className="font-medium">{label}</span>
                                          <span className="text-gray-600">{(conf * 100).toFixed(1)}%</span>
                                        </div>
                                        {Array.isArray(box) && box.length === 4 && (
                                          <div className="text-gray-500 mt-1">
                                            Coordinates: [{box[0]}, {box[1]}, {box[2]}, {box[3]}]
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            ) : (
                              <p className="text-sm text-gray-500">No detections</p>
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-3">
                        <ModelIcon model={predictions.model?.toLowerCase()} />
                        <h3 className="font-semibold text-lg">{predictions.model}</h3>
                      </div>

                      {!predictions.result ? (
                        <p className="text-red-600">No results</p>
                      ) : predictions.result.error ? (
                        <p className="text-red-600">{predictions.result.error}</p>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">Prediction:</span>
                            <span className="text-lg font-bold text-blue-600">{predictions.result.prediction}</span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="font-medium">Confidence:</span>
                            <div className="flex items-center space-x-2">
                              <span className={`font-bold ${getConfidenceColor(predictions.result.confidence)}`}>
                                {(predictions.result.confidence * 100).toFixed(1)}%
                              </span>
                              {getConfidenceIcon(predictions.result.confidence)}
                            </div>
                          </div>

                          {predictions.result.image && (
                          <>
                            <img
                              src={predictions.result.image}
                              alt={`${predictions.model} result`}
                              className="max-w-full rounded-lg mb-4 shadow"
                            />
                          </>
                        )}

                          {Array.isArray(predictions.result.detections) && predictions.result.detections.length > 0 && (
                            <div className="mt-3">
                              <p className="text-sm font-medium text-gray-700 mb-2">
                                Знайдено уражень: {predictions.result.detections.length}
                              </p>
                              <div className="space-y-2">
                                {predictions.result.detections.map((detection, index) => {
                                  const box = detection.bbox || detection.box || [];
                                  const label = detection.class || detection.label || 'Unknown';
                                  const conf = detection.confidence || detection.conf || 0;

                                  return (
                                    <div key={index} className="text-xs bg-yellow-50 border border-yellow-200 rounded p-2">
                                      <div className="flex justify-between items-center">
                                        <span className="font-medium">{label}</span>
                                        <span className="text-gray-600">{(conf * 100).toFixed(1)}%</span>
                                      </div>
                                      {Array.isArray(box) && box.length === 4 && (
                                        <div className="text-gray-500 mt-1">
                                          Координати: [{box[0]}, {box[1]}, {box[2]}, {box[3]}]
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {predictions.result.note && (
                            <p className="text-sm text-gray-500 italic mt-2">{predictions.result.note}</p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Camera className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>Upload an image to get analysis results</p>
                </div>
              )}
            </div>
          </div>

          {/* Info Section */}
          <div className="mt-8 bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">About Models</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <Brain className="w-12 h-12 mx-auto mb-3 text-blue-600" />
                <h3 className="font-semibold mb-2">Baseline CNN</h3>
                <p className="text-sm text-gray-600">Classic convolutional neural network for image classification</p>
              </div>
              <div className="text-center">
                <Eye className="w-12 h-12 mx-auto mb-3 text-purple-600" />
                <h3 className="font-semibold mb-2">Vision Transformer</h3>
                <p className="text-sm text-gray-600">Modern architecture based on attention mechanism</p>
              </div>
              <div className="text-center">
                <Zap className="w-12 h-12 mx-auto mb-3 text-yellow-600" />
                <h3 className="font-semibold mb-2">YOLO v8</h3>
                <p className="text-sm text-gray-600">Object detection model adapted for classification</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;