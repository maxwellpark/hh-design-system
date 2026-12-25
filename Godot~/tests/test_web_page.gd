extends "res://tests/test_case.gd"

const HHWebPage := preload("res://addons/hh_studio/hh_web_page.gd")


func test_off_the_web_there_is_no_page_to_tell() -> bool:
	check(not HHWebPage.mark_ready(), "nothing to tell off the web")
	return done()
