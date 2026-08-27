ALTER TABLE streamer_watch_points
RENAME TO live_streams_user_levels;

ALTER TABLE watch_levels
RENAME TO live_streams_levels;

ALTER TABLE live_streams_user_levels
RENAME COLUMN streamer_id TO creator_id;
