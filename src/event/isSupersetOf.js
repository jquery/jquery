// Check if sorted array `big` is a superset of sorted array `small`.
export function isSupersetOf( big, small ) {
	var bigIndex = 0,
		smallIndex = 0,
		bigLength = big.length,
		smallLength = small.length;

	for ( ; bigIndex < bigLength && smallIndex < smallLength; bigIndex++ ) {
		if ( big[ bigIndex ] === small[ smallIndex ] ) {
			smallIndex++;
		}
	}

	return smallIndex === smallLength;
}
