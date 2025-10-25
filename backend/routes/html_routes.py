from flask import Blueprint, request, jsonify
from datetime import datetime
import json
import os
import uuid

html_bp = Blueprint('html', __name__)

# Path to JSON storage file
STORAGE_FILE = 'data/html_data.json'

# Ensure data directory exists
os.makedirs('data', exist_ok=True)


def load_data():
    """Load data from JSON file"""
    if os.path.exists(STORAGE_FILE):
        try:
            with open(STORAGE_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading data: {e}")
            return []
    return []


def save_data(data):
    """Save data to JSON file"""
    try:
        with open(STORAGE_FILE, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        return True
    except Exception as e:
        print(f"Error saving data: {e}")
        return False


@html_bp.route('/html', methods=['POST'])
def receive_html():
    """
    Receive HTML content from Chrome extension

    Expected JSON payload:
    {
        "url": "https://example.com",
        "title": "Page Title",
        "html": "<html>...</html>",
        "timestamp": "2024-01-01T00:00:00Z",
        "metadata": {...}
    }
    """
    try:
        # Get JSON data from request
        data = request.get_json()

        if not data:
            return jsonify({'error': 'No data provided'}), 400

        # Validate required fields
        required_fields = ['url', 'title', 'html']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        # Generate unique ID
        entry_id = str(uuid.uuid4())

        # Create entry
        entry = {
            'id': entry_id,
            'url': data['url'],
            'title': data['title'],
            'html': data['html'],
            'timestamp': data.get('timestamp', datetime.utcnow().isoformat()),
            'metadata': data.get('metadata', {}),
            'received_at': datetime.utcnow().isoformat(),
            'html_length': len(data['html'])
        }

        # Load existing data
        all_data = load_data()

        # Add new entry
        all_data.insert(0, entry)  # Insert at beginning

        # Save to file
        if save_data(all_data):
            return jsonify({
                'success': True,
                'id': entry_id,
                'message': 'HTML content received successfully',
                'html_length': entry['html_length']
            }), 201
        else:
            return jsonify({'error': 'Failed to save data'}), 500

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@html_bp.route('/html/history', methods=['GET'])
def get_history():
    """
    Get HTML history with pagination

    Query parameters:
    - limit: Number of items to return (default: 10, max: 100)
    - offset: Number of items to skip (default: 0)
    """
    try:
        # Get query parameters
        limit = min(int(request.args.get('limit', 10)), 100)
        offset = int(request.args.get('offset', 0))

        # Load data
        all_data = load_data()

        # Apply pagination
        paginated_data = all_data[offset:offset + limit]

        # Remove HTML content from response (send only metadata)
        response_data = []
        for entry in paginated_data:
            response_entry = {
                'id': entry['id'],
                'url': entry['url'],
                'title': entry['title'],
                'timestamp': entry['timestamp'],
                'received_at': entry['received_at'],
                'html_length': entry['html_length'],
                'metadata': entry.get('metadata', {})
            }
            response_data.append(response_entry)

        return jsonify({
            'success': True,
            'data': response_data,
            'total': len(all_data),
            'limit': limit,
            'offset': offset
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@html_bp.route('/html/<id>', methods=['GET'])
def get_html_by_id(id):
    """Get specific HTML entry by ID"""
    try:
        # Load data
        all_data = load_data()

        # Find entry by ID
        entry = next((item for item in all_data if item['id'] == id), None)

        if entry:
            return jsonify({
                'success': True,
                'data': entry
            }), 200
        else:
            return jsonify({'error': 'Entry not found'}), 404

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@html_bp.route('/html/<id>', methods=['DELETE'])
def delete_html_by_id(id):
    """Delete HTML entry by ID"""
    try:
        # Load data
        all_data = load_data()

        # Find and remove entry
        original_length = len(all_data)
        all_data = [item for item in all_data if item['id'] != id]

        if len(all_data) < original_length:
            # Save updated data
            if save_data(all_data):
                return jsonify({
                    'success': True,
                    'message': 'Entry deleted successfully'
                }), 200
            else:
                return jsonify({'error': 'Failed to save data'}), 500
        else:
            return jsonify({'error': 'Entry not found'}), 404

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@html_bp.route('/html/search', methods=['GET'])
def search_html():
    """
    Search HTML entries

    Query parameters:
    - q: Search query (searches in title and URL)
    """
    try:
        query = request.args.get('q', '').lower()

        if not query:
            return jsonify({'error': 'Search query is required'}), 400

        # Load data
        all_data = load_data()

        # Search in title and URL
        results = []
        for entry in all_data:
            if (query in entry['title'].lower() or
                query in entry['url'].lower()):
                # Remove HTML content from response
                result_entry = {
                    'id': entry['id'],
                    'url': entry['url'],
                    'title': entry['title'],
                    'timestamp': entry['timestamp'],
                    'received_at': entry['received_at'],
                    'html_length': entry['html_length'],
                    'metadata': entry.get('metadata', {})
                }
                results.append(result_entry)

        return jsonify({
            'success': True,
            'data': results,
            'total': len(results),
            'query': query
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@html_bp.route('/html/stats', methods=['GET'])
def get_stats():
    """Get statistics about stored HTML data"""
    try:
        # Load data
        all_data = load_data()

        # Calculate statistics
        total_entries = len(all_data)
        total_html_size = sum(entry['html_length'] for entry in all_data)

        # Get unique domains
        domains = set()
        for entry in all_data:
            try:
                from urllib.parse import urlparse
                domain = urlparse(entry['url']).netloc
                domains.add(domain)
            except:
                pass

        stats = {
            'total_entries': total_entries,
            'total_html_size': total_html_size,
            'unique_domains': len(domains),
            'average_html_size': total_html_size // total_entries if total_entries > 0 else 0
        }

        return jsonify({
            'success': True,
            'stats': stats
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@html_bp.route('/html/clear', methods=['DELETE'])
def clear_all():
    """Clear all HTML data (use with caution)"""
    try:
        # Save empty array
        if save_data([]):
            return jsonify({
                'success': True,
                'message': 'All data cleared successfully'
            }), 200
        else:
            return jsonify({'error': 'Failed to clear data'}), 500

    except Exception as e:
        return jsonify({'error': str(e)}), 500
