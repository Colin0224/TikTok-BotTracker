import React from 'react';
import './Pagination.css';

/**
 * Pagination Component
 * Provides navigation controls for paginated data
 */
function Pagination({ currentPage, pageSize, total, onPageChange }) {
  const totalPages = Math.ceil(total / pageSize);
  const isFirstPage = currentPage === 1;
  const isLastPage = currentPage >= totalPages;

  const handlePrevious = () => {
    if (!isFirstPage) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (!isLastPage) {
      onPageChange(currentPage + 1);
    }
  };

  // Don't show pagination if there's only one page or no data
  if (total === 0 || totalPages <= 1) {
    return null;
  }

  return (
    <div className="pagination">
      <button
        className="pagination-btn"
        onClick={handlePrevious}
        disabled={isFirstPage}
      >
        Previous
      </button>
      
      <span className="pagination-info">
        Page {currentPage} of {totalPages}
      </span>
      
      <button
        className="pagination-btn"
        onClick={handleNext}
        disabled={isLastPage}
      >
        Next
      </button>
    </div>
  );
}

export default Pagination;
