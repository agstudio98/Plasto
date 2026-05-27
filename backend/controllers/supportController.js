/**
 * @fileoverview Support Bot Controller (PlastoBot).
 * 
 * Optimized for a concise, tag-only navigation system.
 * Returns translation keys to ensure full internationalization support.
 */

const asyncHandler = require('../utils/asyncHandler');
const { successResponse } = require('../utils/apiResponse');

/**
 * Support Tree Configuration
 * Maps option values to their respective translation keys and sub-options.
 * This structure avoids hardcoded strings and promotes scalability.
 */
const SUPPORT_TREE = {
  START: {
    key: 'START',
    options: ['TECH_ISSUES']
  },
  // --- Technical Branch ---
  TECH_ISSUES: {
    key: 'TECH_ISSUES',
    options: ['TECH_LOADING', 'TECH_VISUAL', 'TECH_MOBILE']
  },
  TECH_LOADING: {
    key: 'TECH_LOADING',
    options: ['TECH_ISSUES', 'START']
  },
  TECH_VISUAL: {
    key: 'TECH_VISUAL',
    options: ['TECH_ISSUES', 'START']
  },
  TECH_MOBILE: {
    key: 'TECH_MOBILE',
    options: ['TECH_ISSUES', 'START']
  }
};

/**
 * Handles incoming support requests.
 * Only processes tag-based options; text messages are ignored as per requirements.
 * 
 * @route POST /api/support
 */
const handleSupportMessage = asyncHandler(async (req, res) => {
  const { option = 'START' } = req.body;
  
  // Retrieve node from tree or fallback to START
  const node = SUPPORT_TREE[option] || SUPPORT_TREE.START;
  
  // Build the response using translation keys
  const responseData = {
    step: node.key,
    // Map sub-options to a structure the frontend expects, 
    // but only providing the value/key for the frontend to translate labels.
    subOptions: node.options.map(optKey => ({
      value: optKey,
      labelKey: `SUPPORT.TREE.${optKey}.LABEL` // We will need to adjust labels in i18n
    }))
  };

  successResponse(res, responseData);
});

module.exports = {
  handleSupportMessage,
};
